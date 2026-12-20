import type { User as FirebaseUser } from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { UserProfile } from '../types';
import { buildGoogleAccountKey, buildLocalAccountKey } from './customerAccounts';

export const GUEST_WISHLIST_STORAGE_KEY = 'pos_wishlist_guest_v1';
export const ACCOUNT_WISHLISTS_STORAGE_KEY = 'pos_wishlist_accounts_v1';
export const MAX_WISHLIST_ITEMS = 100;

const VALID_PRODUCT_ID_RE = /^[A-Za-z0-9_-]{1,128}$/;

export function normalizeWishlistIds(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const raw of input) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed || !VALID_PRODUCT_ID_RE.test(trimmed)) continue;
    if (seen.has(trimmed)) continue;
    seen.add(trimmed);
    normalized.push(trimmed);
    if (normalized.length >= MAX_WISHLIST_ITEMS) break;
  }

  return normalized;
}

export function getWishlistAccountKey(user: UserProfile | null): string | null {
  if (!user) return null;
  if (user.accountKey && user.accountKey.trim()) {
    return user.accountKey.trim();
  }
  if (user.uid && user.uid.trim()) {
    return buildGoogleAccountKey(user.uid);
  }
  const fallbackIdentifier = (user.email || user.phone || user.name || '').trim();
  if (!fallbackIdentifier) return null;
  return buildLocalAccountKey(fallbackIdentifier);
}

export function loadGuestWishlist(): string[] {
  try {
    const raw = localStorage.getItem(GUEST_WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    return normalizeWishlistIds(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveGuestWishlist(ids: string[]): string[] {
  const cleaned = normalizeWishlistIds(ids);
  try {
    localStorage.setItem(GUEST_WISHLIST_STORAGE_KEY, JSON.stringify(cleaned));
  } catch {
    // ignore storage quota errors
  }
  return cleaned;
}

export function clearGuestWishlist(): void {
  try {
    localStorage.removeItem(GUEST_WISHLIST_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

function readAccountWishlistsMap(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(ACCOUNT_WISHLISTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const safeMap: Record<string, string[]> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      safeMap[key] = normalizeWishlistIds(value);
    }
    return safeMap;
  } catch {
    return {};
  }
}

export function loadAccountWishlistLocal(accountKey: string): string[] {
  if (!accountKey) return [];
  const map = readAccountWishlistsMap();
  return map[accountKey] || [];
}

export function saveAccountWishlistLocal(accountKey: string, ids: string[]): string[] {
  const cleaned = normalizeWishlistIds(ids);
  if (!accountKey) return cleaned;
  try {
    const map = readAccountWishlistsMap();
    map[accountKey] = cleaned;
    localStorage.setItem(ACCOUNT_WISHLISTS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
  return cleaned;
}

export function mergeWishlistIdLists(baseIds: string[], incomingIds: string[]): string[] {
  return normalizeWishlistIds([...baseIds, ...incomingIds]);
}

export function loadActiveWishlist(user: UserProfile | null): string[] {
  const accountKey = getWishlistAccountKey(user);
  if (!accountKey) {
    return loadGuestWishlist();
  }
  return loadAccountWishlistLocal(accountKey);
}

function isSameList(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

async function persistWishlistToFirestore(
  firebaseUser: FirebaseUser,
  productIds: string[]
): Promise<boolean> {
  if (!firebaseUser.uid || !firebaseUser.emailVerified) return false;

  const uid = firebaseUser.uid;
  const path = `wishlists/${uid}`;
  const safeIds = normalizeWishlistIds(productIds);
  const wishlistRef = doc(db, 'wishlists', uid);

  try {
    const existing = await getDoc(wishlistRef);
    if (existing.exists()) {
      await updateDoc(wishlistRef, {
        productIds: safeIds,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(wishlistRef, {
        uid,
        productIds: safeIds,
        updatedAt: serverTimestamp(),
      });
    }
    return true;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch {
      // Do not break local wishlist UX if cloud temporarily rejects or offline
    }
    return false;
  }
}

/**
 * Persists wishlist strictly for the active customer account (isolated by accountKey + Firestore /wishlists/{uid})
 * or for the guest session when signed out.
 */
export async function saveWishlistForUser(
  ids: string[],
  user: UserProfile | null,
  firebaseUser?: FirebaseUser | null
): Promise<{ ids: string[]; syncedToCloud: boolean }> {
  const cleaned = normalizeWishlistIds(ids);
  const accountKey = getWishlistAccountKey(user);

  if (!accountKey || !user) {
    saveGuestWishlist(cleaned);
    return { ids: cleaned, syncedToCloud: false };
  }

  saveAccountWishlistLocal(accountKey, cleaned);

  let syncedToCloud = false;
  if (
    user.authProvider === 'google' &&
    user.uid &&
    firebaseUser &&
    firebaseUser.uid === user.uid &&
    firebaseUser.emailVerified
  ) {
    syncedToCloud = await persistWishlistToFirestore(firebaseUser, cleaned);
  }

  return { ids: cleaned, syncedToCloud };
}

/**
 * Merges any guest wishlist items into the newly signed-in customer's private account wishlist,
 * persists to Firestore (for verified Google accounts) + per-account local storage, and clears
 * the guest wishlist so items never leak to another account after logout.
 */
export async function mergeGuestWishlistIntoAccount(
  user: UserProfile,
  firebaseUser?: FirebaseUser | null
): Promise<{ ids: string[]; mergedFromGuestCount: number; syncedToCloud: boolean }> {
  const accountKey = getWishlistAccountKey(user);
  if (!accountKey) {
    return { ids: loadGuestWishlist(), mergedFromGuestCount: 0, syncedToCloud: false };
  }

  const guestIds = loadGuestWishlist();
  const localAccountIds = loadAccountWishlistLocal(accountKey);

  let cloudIds: string[] | null = null;
  const canUseCloud = Boolean(
    user.authProvider === 'google' &&
      user.uid &&
      firebaseUser &&
      firebaseUser.uid === user.uid &&
      firebaseUser.emailVerified
  );

  if (canUseCloud && firebaseUser) {
    const path = `wishlists/${firebaseUser.uid}`;
    try {
      const snap = await getDoc(doc(db, 'wishlists', firebaseUser.uid));
      if (snap.exists()) {
        const data = snap.data() as { productIds?: unknown };
        cloudIds = normalizeWishlistIds(data.productIds);
      } else {
        cloudIds = [];
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch {
        // Gracefully fall back to per-account local cache
      }
    }
  }

  // Account's existing items (cloud takes precedence when present, merged with any unsynced local cache for THIS account)
  const existingAccountIds =
    cloudIds !== null
      ? mergeWishlistIdLists(cloudIds, localAccountIds)
      : localAccountIds;

  const existingSet = new Set(existingAccountIds);
  const mergedFromGuestCount = guestIds.filter((id) => !existingSet.has(id)).length;

  // Put newly merged guest items at the front or preserve existing order cleanly
  const mergedIds = mergeWishlistIdLists(existingAccountIds, guestIds);

  saveAccountWishlistLocal(accountKey, mergedIds);

  // Clear guest wishlist after transferring into this account so another customer signing in later never inherits it
  if (guestIds.length > 0) {
    clearGuestWishlist();
  }

  let syncedToCloud = false;
  if (canUseCloud && firebaseUser) {
    const needsCloudWrite =
      cloudIds === null || !isSameList(cloudIds, mergedIds) || guestIds.length > 0;
    if (needsCloudWrite) {
      syncedToCloud = await persistWishlistToFirestore(firebaseUser, mergedIds);
    } else {
      syncedToCloud = true;
    }
  }

  return { ids: mergedIds, mergedFromGuestCount, syncedToCloud };
}

/**
 * Subscribes strictly to the signed-in Google customer's own Firestore wishlist document (`/wishlists/{uid}`)
 * for real-time cross-device sync with zero cross-account exposure.
 */
export function subscribeToCustomerWishlist(
  firebaseUser: FirebaseUser,
  onUpdate: (ids: string[]) => void
): () => void {
  if (!firebaseUser.uid || !firebaseUser.emailVerified) {
    return () => {};
  }

  const uid = firebaseUser.uid;
  const accountKey = buildGoogleAccountKey(uid);
  const path = `wishlists/${uid}`;
  const wishlistRef = doc(db, 'wishlists', uid);

  return onSnapshot(
    wishlistRef,
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as { productIds?: unknown };
      const cloudIds = normalizeWishlistIds(data.productIds);
      saveAccountWishlistLocal(accountKey, cloudIds);
      onUpdate(cloudIds);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch {
        // Keep local wishlist working smoothly if real-time listener fails
      }
    }
  );
}

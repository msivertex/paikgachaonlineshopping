import { signInWithPopup, signOut, type User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { OrderDetails, UserProfile } from '../types';
import { PAIKGACHA_UNIONS } from '../data/products';

const PROFILES_MAP_STORAGE_KEY = 'pos_customer_profiles_v1';
const ACTIVE_ACCOUNT_KEY_STORAGE = 'pos_active_customer_account_key';
const LEGACY_USER_STORAGE_KEY = 'pos_user';

export const CUSTOMER_DISTRICTS = [
  'Paikgacha, Khulna',
  'Khulna City / Sadar',
  'Khulna District (Koyra / Dumuria)',
  'Bagerhat District',
  'Satkhira District',
  'Jashore District',
] as const;

export function buildGoogleAccountKey(uid: string): string {
  return `uid:${uid.trim()}`;
}

export function buildLocalAccountKey(identifier: string): string {
  return `acct:${identifier.trim().toLowerCase()}`;
}

export function sanitizePhotoUrl(url: unknown): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim().slice(0, 1000);
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function readIsolatedProfilesMap(): Record<string, UserProfile> {
  try {
    const raw = localStorage.getItem(PROFILES_MAP_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, UserProfile>) : {};
  } catch {
    return {};
  }
}

function writeIsolatedProfile(accountKey: string, profile: UserProfile): void {
  try {
    const map = readIsolatedProfilesMap();
    map[accountKey] = profile;
    localStorage.setItem(PROFILES_MAP_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function readIsolatedProfile(accountKey: string): UserProfile | null {
  if (!accountKey) return null;
  const map = readIsolatedProfilesMap();
  return map[accountKey] || null;
}

export function findRegisteredProfileByEmail(email: string): UserProfile | null {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  const map = readIsolatedProfilesMap();
  const direct = map[buildLocalAccountKey(normalized)];
  if (direct) return direct;
  for (const profile of Object.values(map)) {
    if (profile?.email && profile.email.trim().toLowerCase() === normalized) {
      return profile;
    }
  }
  return null;
}

export function setActiveCustomerAccountKey(accountKey: string | null): void {
  try {
    if (accountKey) {
      localStorage.setItem(ACTIVE_ACCOUNT_KEY_STORAGE, accountKey);
    } else {
      localStorage.removeItem(ACTIVE_ACCOUNT_KEY_STORAGE);
    }
    // Remove legacy global single-user key so accounts never bleed into each other
    localStorage.removeItem(LEGACY_USER_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function restoreActiveCustomerProfile(): UserProfile | null {
  try {
    const activeKey = localStorage.getItem(ACTIVE_ACCOUNT_KEY_STORAGE);
    if (activeKey) {
      return readIsolatedProfile(activeKey);
    }
    // One-time clean migration from legacy key if present
    const legacyRaw = localStorage.getItem(LEGACY_USER_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as UserProfile;
      if (legacy && (legacy.email || legacy.phone)) {
        const key = legacy.uid
          ? buildGoogleAccountKey(legacy.uid)
          : buildLocalAccountKey(legacy.email || legacy.phone);
        const migrated: UserProfile = {
          ...legacy,
          accountKey: key,
          authProvider: legacy.authProvider || (legacy.uid ? 'google' : 'local'),
          districtThana: legacy.districtThana || CUSTOMER_DISTRICTS[0],
        };
        writeIsolatedProfile(key, migrated);
        setActiveCustomerAccountKey(key);
        return migrated;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return null;
}

/**
 * Loads ONLY the authenticated Google customer's own profile & saved address
 * from Cloud Firestore (`customers/{uid}`), merged with their own per-account local cache.
 */
export async function loadGoogleCustomerProfile(firebaseUser: FirebaseUser): Promise<UserProfile> {
  const accountKey = buildGoogleAccountKey(firebaseUser.uid);
  const localSaved = readIsolatedProfile(accountKey);

  const googleName =
    firebaseUser.displayName?.trim() ||
    firebaseUser.email?.split('@')[0] ||
    'Customer';
  const googleEmail = (firebaseUser.email || '').trim().toLowerCase();
  const googlePhoto = sanitizePhotoUrl(firebaseUser.photoURL);

  let cloudData: Record<string, unknown> | null = null;
  if (firebaseUser.emailVerified && firebaseUser.uid) {
    const path = `customers/${firebaseUser.uid}`;
    try {
      const snap = await getDoc(doc(db, 'customers', firebaseUser.uid));
      if (snap.exists()) {
        cloudData = snap.data() as Record<string, unknown>;
      }
    } catch (error) {
      // Log structured Firestore error without blocking login if rules/network temporarily fail
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch {
        // fallback cleanly to account-isolated local cache
      }
    }
  }

  const resolvedProfile: UserProfile = {
    accountKey,
    uid: firebaseUser.uid,
    authProvider: 'google',
    photoUrl:
      googlePhoto ||
      sanitizePhotoUrl(cloudData?.photoUrl) ||
      sanitizePhotoUrl(localSaved?.photoUrl),
    name:
      (typeof cloudData?.name === 'string' && cloudData.name.trim()) ||
      localSaved?.name ||
      googleName,
    email: googleEmail || (typeof cloudData?.email === 'string' ? cloudData.email : '') || localSaved?.email || '',
    phone:
      (typeof cloudData?.phone === 'string' ? cloudData.phone.trim() : undefined) ??
      localSaved?.phone ??
      '',
    districtThana:
      (typeof cloudData?.districtThana === 'string' && cloudData.districtThana.trim()) ||
      localSaved?.districtThana ||
      CUSTOMER_DISTRICTS[0],
    unionArea:
      (typeof cloudData?.unionArea === 'string' && cloudData.unionArea.trim()) ||
      localSaved?.unionArea ||
      PAIKGACHA_UNIONS[0],
    address:
      (typeof cloudData?.address === 'string' ? cloudData.address.trim() : undefined) ??
      localSaved?.address ??
      '',
  };

  writeIsolatedProfile(accountKey, resolvedProfile);
  setActiveCustomerAccountKey(accountKey);
  return resolvedProfile;
}

/**
 * Signs in a customer via Firebase GoogleAuthProvider popup and loads their isolated profile.
 */
export async function signInCustomerWithGoogle(): Promise<UserProfile> {
  const credential = await signInWithPopup(auth, googleProvider);
  const firebaseUser = credential.user;
  const profile = await loadGoogleCustomerProfile(firebaseUser);

  // Ensure initial cloud profile document exists for this customer UID (strictly own UID)
  if (firebaseUser.emailVerified && firebaseUser.email) {
    try {
      await persistCustomerProfileToFirestore(profile, firebaseUser);
    } catch {
      // Non-blocking on initial login; profile is already cached under uid:<uid>
    }
  }

  return profile;
}

async function persistCustomerProfileToFirestore(
  profile: UserProfile,
  firebaseUser: FirebaseUser
): Promise<void> {
  if (!firebaseUser.emailVerified || !firebaseUser.email) return;
  if (profile.uid && profile.uid !== firebaseUser.uid) {
    throw new Error('Cannot save profile to another account.');
  }

  const uid = firebaseUser.uid;
  const path = `customers/${uid}`;
  const safeName = (profile.name.trim() || firebaseUser.displayName?.trim() || 'Customer').slice(
    0,
    120
  );
  const safeEmail = firebaseUser.email.trim().slice(0, 160);
  const safePhoto = sanitizePhotoUrl(profile.photoUrl || firebaseUser.photoURL) || '';
  const safePhone = profile.phone.trim().slice(0, 40);
  const safeDistrict = (profile.districtThana || CUSTOMER_DISTRICTS[0]).trim().slice(0, 120);
  const safeUnion = (profile.unionArea || PAIKGACHA_UNIONS[0]).trim().slice(0, 160);
  const safeAddress = profile.address.trim().slice(0, 500);

  const customerRef = doc(db, 'customers', uid);
  try {
    const existing = await getDoc(customerRef);
    if (existing.exists()) {
      await updateDoc(customerRef, {
        name: safeName,
        photoUrl: safePhoto,
        phone: safePhone,
        districtThana: safeDistrict,
        unionArea: safeUnion,
        address: safeAddress,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(customerRef, {
        uid,
        email: safeEmail,
        name: safeName,
        photoUrl: safePhoto,
        phone: safePhone,
        districtThana: safeDistrict,
        unionArea: safeUnion,
        address: safeAddress,
        authProvider: 'google',
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Saves the signed-in customer's own profile & delivery address strictly isolated to their account.
 * For Google-authenticated customers, persists to Firestore `/customers/{uid}` + per-account cache.
 * For local email/mobile accounts, persists strictly under their own `acct:<key>` entry.
 */
export async function saveCustomerProfile(
  input: UserProfile,
  firebaseUser?: FirebaseUser | null
): Promise<{ profile: UserProfile; syncedToCloud: boolean }> {
  const isGoogle = input.authProvider === 'google' && Boolean(input.uid);
  const accountKey =
    input.accountKey ||
    (isGoogle && input.uid
      ? buildGoogleAccountKey(input.uid)
      : buildLocalAccountKey(input.email || input.phone || input.name));

  const cleanedProfile: UserProfile = {
    accountKey,
    uid: isGoogle ? input.uid : undefined,
    authProvider: isGoogle ? 'google' : 'local',
    photoUrl: sanitizePhotoUrl(input.photoUrl),
    name: input.name.trim().slice(0, 120) || 'Customer',
    email: input.email.trim().slice(0, 160),
    phone: input.phone.trim().slice(0, 40),
    districtThana: (input.districtThana || CUSTOMER_DISTRICTS[0]).trim().slice(0, 120),
    unionArea: (input.unionArea || PAIKGACHA_UNIONS[0]).trim().slice(0, 160),
    address: input.address.trim().slice(0, 500),
  };

  writeIsolatedProfile(accountKey, cleanedProfile);
  setActiveCustomerAccountKey(accountKey);

  let syncedToCloud = false;
  if (isGoogle && firebaseUser && firebaseUser.uid === cleanedProfile.uid) {
    await persistCustomerProfileToFirestore(cleanedProfile, firebaseUser);
    syncedToCloud = true;
  }

  return { profile: cleanedProfile, syncedToCloud };
}

/**
 * Signs out the active customer session cleanly so no profile/address persists into Guest or next account.
 */
export async function signOutCustomerSession(profile: UserProfile | null): Promise<void> {
  setActiveCustomerAccountKey(null);
  if (profile?.authProvider === 'google' && auth.currentUser) {
    await signOut(auth);
  }
}

/**
 * Filters browser orders so a signed-in customer only sees orders placed by their own account.
 */
export function filterOrdersForCustomer(
  orders: OrderDetails[],
  user: UserProfile | null
): OrderDetails[] {
  if (!user) return [];
  const userKey = user.accountKey || (user.uid ? buildGoogleAccountKey(user.uid) : '');

  return orders.filter((order) => {
    if (user.uid) {
      if (order.customerUid) {
        return order.customerUid === user.uid;
      }
      if (order.customerAccountKey) {
        return order.customerAccountKey === buildGoogleAccountKey(user.uid);
      }
      return false;
    }

    if (userKey && order.customerAccountKey) {
      return order.customerAccountKey === userKey;
    }

    return false;
  });
}

/**
 * Merges real-time cloud orders (from Firestore) with same-device local orders strictly for
 * the signed-in customer. Cloud order records always take precedence so live admin status
 * updates reflect immediately.
 */
export function mergeCustomerOrders(
  cloudOrders: OrderDetails[],
  localOrders: OrderDetails[],
  user: UserProfile | null
): OrderDetails[] {
  if (!user) return [];

  const ownLocal = filterOrdersForCustomer(localOrders, user);
  const ownCloud = filterOrdersForCustomer(cloudOrders, user);

  const byOrderId = new Map<string, OrderDetails>();
  for (const localOrder of ownLocal) {
    byOrderId.set(localOrder.orderId, localOrder);
  }
  for (const cloudOrder of ownCloud) {
    byOrderId.set(cloudOrder.orderId, cloudOrder);
  }

  return Array.from(byOrderId.values()).sort((a, b) => {
    const timeA = a.createdAtIso ? Date.parse(a.createdAtIso) : 0;
    const timeB = b.createdAtIso ? Date.parse(b.createdAtIso) : 0;
    return timeB - timeA;
  });
}

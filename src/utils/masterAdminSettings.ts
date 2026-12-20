import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  isMasterAdmin,
  MASTER_ADMIN_EMAIL,
  OperationType,
} from '../firebase';

export interface ShopSettingsData {
  storeName: string;
  supportEmail: string;
  hotlinePhone: string;
  paikgachaDeliveryFee: number;
  regionalDeliveryFee: number;
  codEnabled: boolean;
  announcementNote: string;
  updatedByEmail?: string;
  updatedAtDisplay?: string;
}

export interface AdminAuditRecord {
  uid: string;
  email: string;
  displayName: string;
  roleLabel: 'MASTER ADMIN' | 'SUPER ADMIN';
  lastLoginDisplay: string;
}

export const DEFAULT_SHOP_SETTINGS: ShopSettingsData = {
  storeName: 'Paikgacha Online Shopping',
  supportEmail: 'paikgachaonlineshopping@gmail.com',
  hotlinePhone: '+880 1614-261129',
  paikgachaDeliveryFee: 40,
  regionalDeliveryFee: 80,
  codEnabled: true,
  announcementNote: 'Paikgacha ৳40 · Khulna/Bagerhat/Satkhira/Jashore ৳80 · Cash on Delivery active.',
};

const SHOP_SETTINGS_DOC_ID = 'store_config';

function formatTimestamp(ts: unknown): string {
  if (ts && typeof ts === 'object' && 'toDate' in ts && typeof (ts as Timestamp).toDate === 'function') {
    return (ts as Timestamp).toDate().toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return 'Not recorded yet';
}

/**
 * Loads Master-only shop settings from Firestore `/shop_settings/store_config`.
 * Strictly throws Access Denied for Super Admin, customers, and guests.
 */
export async function fetchMasterShopSettings(user: User | null | undefined): Promise<ShopSettingsData> {
  if (!isMasterAdmin(user)) {
    throw new Error('Access denied: Shop Settings are restricted to Master Admin only.');
  }

  const path = `shop_settings/${SHOP_SETTINGS_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, 'shop_settings', SHOP_SETTINGS_DOC_ID));
    if (!snap.exists()) {
      return { ...DEFAULT_SHOP_SETTINGS };
    }
    const raw = snap.data() as Record<string, unknown>;
    return {
      storeName:
        typeof raw.storeName === 'string' && raw.storeName.trim()
          ? raw.storeName.trim()
          : DEFAULT_SHOP_SETTINGS.storeName,
      supportEmail:
        typeof raw.supportEmail === 'string' && raw.supportEmail.trim()
          ? raw.supportEmail.trim()
          : DEFAULT_SHOP_SETTINGS.supportEmail,
      hotlinePhone:
        typeof raw.hotlinePhone === 'string' && raw.hotlinePhone.trim()
          ? raw.hotlinePhone.trim()
          : DEFAULT_SHOP_SETTINGS.hotlinePhone,
      paikgachaDeliveryFee:
        typeof raw.paikgachaDeliveryFee === 'number'
          ? raw.paikgachaDeliveryFee
          : DEFAULT_SHOP_SETTINGS.paikgachaDeliveryFee,
      regionalDeliveryFee:
        typeof raw.regionalDeliveryFee === 'number'
          ? raw.regionalDeliveryFee
          : DEFAULT_SHOP_SETTINGS.regionalDeliveryFee,
      codEnabled:
        typeof raw.codEnabled === 'boolean' ? raw.codEnabled : DEFAULT_SHOP_SETTINGS.codEnabled,
      announcementNote:
        typeof raw.announcementNote === 'string'
          ? raw.announcementNote
          : DEFAULT_SHOP_SETTINGS.announcementNote,
      updatedByEmail: typeof raw.updatedByEmail === 'string' ? raw.updatedByEmail : undefined,
      updatedAtDisplay: formatTimestamp(raw.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Persists Master-only shop settings to Firestore `/shop_settings/store_config`.
 * Strictly throws Access Denied for Super Admin, customers, and guests.
 */
export async function saveMasterShopSettings(
  user: User | null | undefined,
  input: ShopSettingsData
): Promise<ShopSettingsData> {
  if (!isMasterAdmin(user) || !user) {
    throw new Error('Access denied: Only Master Admin can modify Shop Settings.');
  }

  const path = `shop_settings/${SHOP_SETTINGS_DOC_ID}`;
  const settingsRef = doc(db, 'shop_settings', SHOP_SETTINGS_DOC_ID);

  const safePayload = {
    storeName: input.storeName.trim().slice(0, 120) || DEFAULT_SHOP_SETTINGS.storeName,
    supportEmail: input.supportEmail.trim().slice(0, 160) || DEFAULT_SHOP_SETTINGS.supportEmail,
    hotlinePhone: input.hotlinePhone.trim().slice(0, 40) || DEFAULT_SHOP_SETTINGS.hotlinePhone,
    paikgachaDeliveryFee: Math.max(0, Math.min(5000, Number(input.paikgachaDeliveryFee) || 0)),
    regionalDeliveryFee: Math.max(0, Math.min(5000, Number(input.regionalDeliveryFee) || 0)),
    codEnabled: Boolean(input.codEnabled),
    announcementNote: input.announcementNote.trim().slice(0, 300),
    updatedByEmail: MASTER_ADMIN_EMAIL,
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(settingsRef);
    if (existing.exists()) {
      await updateDoc(settingsRef, safePayload);
    } else {
      await setDoc(settingsRef, safePayload);
    }

    return {
      storeName: safePayload.storeName,
      supportEmail: safePayload.supportEmail,
      hotlinePhone: safePayload.hotlinePhone,
      paikgachaDeliveryFee: safePayload.paikgachaDeliveryFee,
      regionalDeliveryFee: safePayload.regionalDeliveryFee,
      codEnabled: safePayload.codEnabled,
      announcementNote: safePayload.announcementNote,
      updatedByEmail: safePayload.updatedByEmail,
      updatedAtDisplay: 'Just now',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Loads real admin session audit entries from Firestore `/admins` (bounded limit 20).
 * Strictly throws Access Denied for Super Admin, customers, and guests.
 */
export async function fetchMasterAdminAuditRecords(
  user: User | null | undefined
): Promise<AdminAuditRecord[]> {
  if (!isMasterAdmin(user)) {
    throw new Error('Access denied: Admin Management is restricted to Master Admin only.');
  }

  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(20)));
    return snap.docs.map((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
      return {
        uid: docSnap.id,
        email,
        displayName:
          typeof data.displayName === 'string' && data.displayName.trim()
            ? data.displayName.trim()
            : email.split('@')[0] || 'Administrator',
        roleLabel: email === MASTER_ADMIN_EMAIL ? 'MASTER ADMIN' : 'SUPER ADMIN',
        lastLoginDisplay: formatTimestamp(data.lastLoginAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

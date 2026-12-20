import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase App and named Firestore database from provisioned config
export const firebaseApp = initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(firebaseApp);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// Strict Two-Tier Admin Allowlist (lowercase normalized — Google sign-in ONLY)
export const MASTER_ADMIN_EMAIL = 'msivertex@gmail.com' as const;
export const SUPER_ADMIN_EMAIL = 'paikgachaonlineshopping@gmail.com' as const;

export const ALLOWED_ADMIN_EMAILS = [
  MASTER_ADMIN_EMAIL,
  SUPER_ADMIN_EMAIL,
] as const;

export type AdminRole = 'master_admin' | 'super_admin' | null;

export type AdminCommandTab =
  | 'orders'
  | 'products'
  | 'customers'
  | 'reviews'
  | 'settings'
  | 'admins'
  | 'diagnostics';

export const MASTER_ONLY_ADMIN_TABS: readonly AdminCommandTab[] = [
  'settings',
  'admins',
  'diagnostics',
] as const;

export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  if (typeof email !== 'string') return false;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  return (ALLOWED_ADMIN_EMAILS as readonly string[]).includes(normalized);
}

export function isGoogleAuthUser(
  user: Pick<User, 'providerData'> | null | undefined
): boolean {
  if (!user || !Array.isArray(user.providerData)) return false;
  return user.providerData.some((provider) => provider?.providerId === 'google.com');
}

type AdminCheckUser =
  | Pick<User, 'email' | 'emailVerified' | 'isAnonymous' | 'providerData'>
  | null
  | undefined;

function getVerifiedGoogleEmail(user: AdminCheckUser): string | null {
  if (!user || user.isAnonymous === true) return null;
  if (user.emailVerified !== true) return null;
  if (!isGoogleAuthUser(user)) return null;
  if (typeof user.email !== 'string') return null;
  const normalized = user.email.trim().toLowerCase();
  return normalized || null;
}

/**
 * MASTER ADMIN = msivertex@gmail.com (verified Google sign-in only).
 * Full access: admin management, shop settings, Cloud & Diagnostics, orders/customers/products/invoices.
 */
export function isMasterAdmin(user: AdminCheckUser): boolean {
  return getVerifiedGoogleEmail(user) === MASTER_ADMIN_EMAIL;
}

/**
 * SUPER ADMIN = paikgachaonlineshopping@gmail.com (verified Google sign-in only).
 * Daily shop operations only: orders, products, customers, invoices.
 * Strictly denied master settings, admin management, and Cloud & Diagnostics.
 */
export function isSuperAdmin(user: AdminCheckUser): boolean {
  return getVerifiedGoogleEmail(user) === SUPER_ADMIN_EMAIL;
}

/**
 * Returns the verified Google admin category ('master_admin' | 'super_admin') or null.
 * Never relies on any client-editable profile `role` field.
 */
export function getAdminRole(user: AdminCheckUser): AdminRole {
  if (isMasterAdmin(user)) return 'master_admin';
  if (isSuperAdmin(user)) return 'super_admin';
  return null;
}

export function getAdminRoleLabel(role: AdminRole): 'MASTER ADMIN' | 'SUPER ADMIN' | null {
  if (role === 'master_admin') return 'MASTER ADMIN';
  if (role === 'super_admin') return 'SUPER ADMIN';
  return null;
}

/**
 * Centralized Single Source of Truth for Admin Authorization (either Master Admin or Super Admin).
 */
export function isAdmin(user: AdminCheckUser): boolean {
  return isMasterAdmin(user) || isSuperAdmin(user);
}

export function isAuthorizedAdminUser(user: AdminCheckUser): boolean {
  return isAdmin(user);
}

export async function signInAdminWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutAdmin() {
  return signOut(auth);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Verify Firestore connection on startup (non-blocking)
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  void testConnection();
}

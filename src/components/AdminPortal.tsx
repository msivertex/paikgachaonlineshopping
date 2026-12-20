import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ArrowLeft, Loader2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { auth, isAdmin, type AdminCommandTab } from '../firebase';
import { Category, OrderDetails, OrderStatus, Product, UserProfile } from '../types';
import { AdminLoginPage } from './AdminLoginPage';
import { AdminDashboard } from './AdminDashboard';
import type { RealtimeSyncMode } from '../utils/supabaseProducts';

export type AdminSubRoute = 'login' | 'dashboard';

interface AdminPortalProps {
  subRoute: AdminSubRoute;
  initialTab?: AdminCommandTab;
  localOrders: OrderDetails[];
  localUser: UserProfile | null;
  catalogProducts: Product[];
  catalogCategories: Category[];
  realtimeSyncMode: RealtimeSyncMode;
  onRefreshCatalog: () => Promise<void>;
  onProductSaved: (product: Product) => void;
  onProductDeleted: (productId: string) => void;
  onCategorySaved: (category: Category) => void;
  onUpdateLocalOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onReviewsModerated?: () => void;
  onNavigateAdminRoute: (nextRoute: AdminSubRoute) => void;
  onExitAdmin: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  subRoute,
  initialTab = 'orders',
  localOrders,
  localUser,
  catalogProducts,
  catalogCategories,
  realtimeSyncMode,
  onRefreshCatalog,
  onProductSaved,
  onProductDeleted,
  onCategorySaved,
  onUpdateLocalOrderStatus,
  onReviewsModerated,
  onNavigateAdminRoute,
  onExitAdmin,
}) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setFirebaseUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Centralized verified Google admin check — never trusts localUser / profile role fields
  const isAuthorized = isAdmin(firebaseUser);

  // Detect any non-admin session (mobile/email local account or non-allowlisted Google account)
  const hasNonAdminSession = !isAuthorized && Boolean(firebaseUser || localUser);

  // Non-admins directly opening /admin or #/admin/dashboard, or any signed-in non-admin customer
  // opening any admin route, must receive Access Denied and redirect cleanly back to storefront.
  const shouldDenyAndRedirect =
    authReady && !isAuthorized && (subRoute !== 'login' || hasNonAdminSession);

  useEffect(() => {
    if (!authReady) return;

    if (isAuthorized && subRoute !== 'dashboard') {
      onNavigateAdminRoute('dashboard');
      return;
    }

    if (shouldDenyAndRedirect) {
      const timer = window.setTimeout(() => {
        onExitAdmin();
      }, 1800);
      return () => window.clearTimeout(timer);
    }
  }, [authReady, isAuthorized, subRoute, shouldDenyAndRedirect, onNavigateAdminRoute, onExitAdmin]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-700 gap-3">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
          <span>Verifying administrator session...</span>
        </div>
      </div>
    );
  }

  // Strictly deny access & redirect to storefront for non-admins hitting protected admin routes
  if (shouldDenyAndRedirect) {
    return (
      <div
        id="admin-access-denied-redirect"
        role="alert"
        className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 font-sans"
      >
        <div className="w-full max-w-md bg-white rounded-3xl border border-rose-200 shadow-lg p-6 sm:p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-extrabold text-slate-900">Access Denied</h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              This area is restricted to authorized Paikgacha Online Shopping administrators.
              Redirecting you back to the storefront...
            </p>
          </div>
          <button
            id="access-denied-return-storefront-btn"
            type="button"
            onClick={onExitAdmin}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Storefront</span>
          </button>
        </div>
      </div>
    );
  }

  // Only unauthenticated direct navigation to #/admin/login shows Google admin sign-in
  if (!isAuthorized || !firebaseUser) {
    return (
      <AdminLoginPage
        firebaseUser={firebaseUser}
        wasRedirectedFromProtectedRoute={false}
        onExitAdmin={onExitAdmin}
      />
    );
  }

  return (
    <AdminDashboard
      firebaseUser={firebaseUser}
      initialTab={initialTab}
      localOrders={localOrders}
      localUser={localUser}
      catalogProducts={catalogProducts}
      catalogCategories={catalogCategories}
      realtimeSyncMode={realtimeSyncMode}
      onRefreshCatalog={onRefreshCatalog}
      onProductSaved={onProductSaved}
      onProductDeleted={onProductDeleted}
      onCategorySaved={onCategorySaved}
      onUpdateLocalOrderStatus={onUpdateLocalOrderStatus}
      onReviewsModerated={onReviewsModerated}
      onExitAdmin={onExitAdmin}
    />
  );
};

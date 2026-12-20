import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Loader2, ShieldCheck } from 'lucide-react';
import { auth, isAuthorizedAdminUser } from '../firebase';
import { Category, OrderDetails, OrderStatus, Product, UserProfile } from '../types';
import { AdminLoginPage } from './AdminLoginPage';
import { AdminDashboard } from './AdminDashboard';
import type { RealtimeSyncMode } from '../utils/supabaseProducts';

export type AdminSubRoute = 'login' | 'dashboard';

interface AdminPortalProps {
  subRoute: AdminSubRoute;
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
  onNavigateAdminRoute: (nextRoute: AdminSubRoute) => void;
  onExitAdmin: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  subRoute,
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
  onNavigateAdminRoute,
  onExitAdmin,
}) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [redirectedFromProtected, setRedirectedFromProtected] = useState<boolean>(
    subRoute !== 'login'
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setFirebaseUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const isAuthorized = isAuthorizedAdminUser(firebaseUser);

  // Enforce strict route protection and redirects
  useEffect(() => {
    if (!authReady) return;

    if (!isAuthorized && subRoute !== 'login') {
      setRedirectedFromProtected(true);
      onNavigateAdminRoute('login');
    } else if (isAuthorized && subRoute !== 'dashboard') {
      setRedirectedFromProtected(false);
      onNavigateAdminRoute('dashboard');
    }
  }, [authReady, isAuthorized, subRoute, onNavigateAdminRoute]);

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

  // Strictly block rendering of AdminDashboard unless user is verified & allowlisted
  if (!isAuthorized || !firebaseUser) {
    return (
      <AdminLoginPage
        firebaseUser={firebaseUser}
        wasRedirectedFromProtectedRoute={redirectedFromProtected}
        onExitAdmin={onExitAdmin}
      />
    );
  }

  return (
    <AdminDashboard
      firebaseUser={firebaseUser}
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
      onExitAdmin={onExitAdmin}
    />
  );
};

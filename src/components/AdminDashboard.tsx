import React, { useEffect, useMemo, useState, useCallback } from 'react';
import type { User } from 'firebase/auth';
import {
  Crown,
  Plus,
  Image as ImageIcon,
  LogOut,
  X,
  ShoppingBag,
  Users,
  Cloud,
  RefreshCw,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Inbox,
  Database,
  ShieldCheck,
  Activity,
  XCircle,
  Info,
  Package,
  CreditCard,
  Truck,
} from 'lucide-react';
import { OrderDetails, Product, UserProfile } from '../types';
import { PRODUCTS } from '../data/products';
import { isAuthorizedAdminUser, signOutAdmin } from '../firebase';
import {
  fetchAdminOrders,
  fetchInventoryWithOverrides,
  recordAdminLogin,
  runLiveCloudDiagnostics,
  type CloudDiagnosticsReport,
} from '../utils/firestoreOrders';
import {
  computeDashboardMetrics,
  DEFAULT_LOW_STOCK_THRESHOLD,
  extractRealCustomers,
  mergeOrdersById,
} from '../utils/adminMetrics';
import { AdminBrandLogosModal } from './AdminBrandLogosModal';
import { AdminAddProductModal } from './AdminAddProductModal';

type CommandCenterTab = 'orders' | 'customers' | 'diagnostics';

interface AdminDashboardProps {
  firebaseUser: User;
  localOrders: OrderDetails[];
  localUser: UserProfile | null;
  onExitAdmin: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  firebaseUser,
  localOrders,
  localUser,
  onExitAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<CommandCenterTab>('orders');
  const [cloudOrders, setCloudOrders] = useState<OrderDetails[]>([]);
  const [inventoryProducts, setInventoryProducts] = useState<Product[]>(PRODUCTS);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState<boolean>(false);

  // Modals
  const [isBrandLogosOpen, setIsBrandLogosOpen] = useState<boolean>(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState<boolean>(false);

  // Live Diagnostics state
  const [diagnosticsReport, setDiagnosticsReport] = useState<CloudDiagnosticsReport | null>(null);
  const [isRunningDiagnostics, setIsRunningDiagnostics] = useState<boolean>(false);

  const loadDashboardData = useCallback(async () => {
    if (!isAuthorizedAdminUser(firebaseUser)) return;
    setIsLoadingData(true);
    setLoadError(null);
    try {
      await recordAdminLogin(firebaseUser);
      const [ordersFromFirestore, productsWithOverrides] = await Promise.all([
        fetchAdminOrders(firebaseUser, PRODUCTS),
        fetchInventoryWithOverrides(PRODUCTS),
      ]);
      setCloudOrders(ordersFromFirestore);
      setInventoryProducts(productsWithOverrides);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? 'Could not sync cloud records right now. Showing available store data.'
          : 'Failed to load dashboard data.'
      );
    } finally {
      setIsLoadingData(false);
    }
  }, [firebaseUser]);

  const executeLiveDiagnostics = useCallback(async () => {
    if (!isAuthorizedAdminUser(firebaseUser)) return;
    setIsRunningDiagnostics(true);
    try {
      const report = await runLiveCloudDiagnostics(firebaseUser);
      setDiagnosticsReport(report);
    } finally {
      setIsRunningDiagnostics(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  // Run live diagnostics the first time the Diagnostics tab is opened
  useEffect(() => {
    if (activeTab === 'diagnostics' && !diagnosticsReport && !isRunningDiagnostics) {
      void executeLiveDiagnostics();
    }
  }, [activeTab, diagnosticsReport, isRunningDiagnostics, executeLiveDiagnostics]);

  const allOrders = useMemo(
    () => mergeOrdersById(cloudOrders, localOrders),
    [cloudOrders, localOrders]
  );

  const realCustomers = useMemo(
    () => extractRealCustomers(allOrders, localUser),
    [allOrders, localUser]
  );

  const metrics = useMemo(
    () => computeDashboardMetrics(allOrders, inventoryProducts, DEFAULT_LOW_STOCK_THRESHOLD),
    [allOrders, inventoryProducts]
  );

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOutAdmin();
    } finally {
      setIsSigningOut(false);
    }
  };

  const adminDisplayName =
    firebaseUser.displayName?.trim() ||
    firebaseUser.email?.split('@')[0] ||
    'Master Administrator';

  const formatBDT = (amount: number) => `৳${amount.toLocaleString('en-BD')}`;

  return (
    <div
      id="super-admin-command-center"
      className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans"
    >
      {/* 1. COMMAND CENTER HEADER */}
      <header
        id="command-center-header"
        className="sticky top-0 z-30 bg-slate-950 text-white border-b border-slate-800 px-4 sm:px-6 py-4"
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-400 flex items-center justify-center flex-shrink-0">
              <Crown className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  Super Admin Command Center
                </h1>
                <span
                  id="primary-super-admin-badge"
                  className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider whitespace-nowrap shrink-0"
                >
                  PRIMARY SUPER ADMIN
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                MSI VERTEX Administration • Paikgacha, Khulna
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            <button
              id="admin-logout-btn"
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isSigningOut ? 'Logging out...' : 'Logout'}</span>
            </button>

            <button
              id="admin-close-btn"
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 transition-colors shrink-0 cursor-pointer"
              aria-label="Close Command Center and return to Storefront"
              title="Close Command Center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* 2. ADMIN PROFILE CARD (Dark Green) */}
        <section
          id="admin-profile-card"
          aria-label="Administrator Profile"
          className="rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 border border-emerald-800/80 text-white p-5 sm:p-6 shadow-md"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            {/* Signed-in Admin Identity */}
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-400/40 text-amber-300 flex items-center justify-center flex-shrink-0">
                <Crown className="w-7 h-7" />
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="admin-profile-name"
                    className="text-lg sm:text-xl font-extrabold text-white tracking-tight truncate"
                  >
                    {adminDisplayName}
                  </h2>
                  <span className="text-xs font-bold text-amber-300 whitespace-nowrap">
                    · Authorized Master Administrator
                  </span>
                </div>
                <p
                  id="admin-profile-email"
                  className="text-xs sm:text-sm font-mono text-emerald-200 truncate"
                >
                  {firebaseUser.email}
                </p>
                <p className="text-xs text-emerald-300/85">
                  Verified Google Super Admin Session · Paikgacha Online Shopping (75 Catalog Products)
                </p>
              </div>
            </div>

            {/* Action Buttons: + Add New Product (Yellow) & Brand Logos (Green) */}
            <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
              <button
                id="admin-add-new-product-btn"
                type="button"
                onClick={() => setIsAddProductOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-extrabold shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>+ Add New Product</span>
              </button>

              <button
                id="admin-brand-logos-btn"
                type="button"
                onClick={() => setIsBrandLogosOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold border border-emerald-400/40 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ImageIcon className="w-4 h-4" />
                <span>Brand Logos</span>
              </button>
            </div>
          </div>
        </section>

        {loadError && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>{loadError}</span>
          </div>
        )}

        {/* Compact Real KPI Summary Row */}
        <section
          aria-label="Store Key Metrics"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Today&apos;s Sales</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <p id="metric-today-sales" className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
              {formatBDT(metrics.todaySales)}
            </p>
            <p className="text-[11px] text-slate-500">
              {metrics.todayOrderCount === 0
                ? '0 orders today'
                : `${metrics.todayOrderCount} order${metrics.todayOrderCount === 1 ? '' : 's'} today`}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Total Orders</span>
              <ShoppingBag className="w-4 h-4 text-blue-600" />
            </div>
            <p id="metric-total-orders" className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
              {metrics.totalOrders}
            </p>
            <p className="text-[11px] text-slate-500">
              {metrics.totalOrders === 0
                ? 'No orders placed yet'
                : `${metrics.deliveredOrdersCount} delivered · ${metrics.confirmedOrdersCount} confirmed`}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Pending Orders</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <p id="metric-pending-orders" className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
              {metrics.pendingOrdersCount}
            </p>
            <p className="text-[11px] text-slate-500">
              {metrics.pendingOrdersCount === 0
                ? 'Queue is clear'
                : 'Awaiting confirmation'}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Low-Stock Items</span>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </div>
            <p id="metric-low-stock-count" className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
              {metrics.lowStockProducts.length}
            </p>
            <p className="text-[11px] text-slate-500">
              &le; {metrics.lowStockThreshold} units · {inventoryProducts.length} products
            </p>
          </div>
        </section>

        {/* 3. TABS WITH COUNTS */}
        <section
          id="command-center-tabs-section"
          className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
        >
          {/* Tab Strip */}
          <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-50/70">
            <div
              role="tablist"
              aria-label="Command Center Sections"
              className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0"
            >
              {/* Tab 1: Orders Management */}
              <button
                id="tab-orders-management"
                role="tab"
                type="button"
                aria-selected={activeTab === 'orders'}
                onClick={() => setActiveTab('orders')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  activeTab === 'orders'
                    ? 'bg-slate-950 text-white border-slate-950'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Orders Management (অর্ডারসমূহ)</span>
                <span
                  id="tab-orders-count"
                  className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold tabular-nums ${
                    activeTab === 'orders'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  {allOrders.length}
                </span>
              </button>

              {/* Tab 2: Customers & Users */}
              <button
                id="tab-customers-users"
                role="tab"
                type="button"
                aria-selected={activeTab === 'customers'}
                onClick={() => setActiveTab('customers')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  activeTab === 'customers'
                    ? 'bg-slate-950 text-white border-slate-950'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Customers &amp; Users (গ্রাহক তালিকা)</span>
                <span
                  id="tab-customers-count"
                  className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold tabular-nums ${
                    activeTab === 'customers'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  {realCustomers.length}
                </span>
              </button>

              {/* Tab 3: Cloud & Supabase Diagnostics */}
              <button
                id="tab-cloud-diagnostics"
                role="tab"
                type="button"
                aria-selected={activeTab === 'diagnostics'}
                onClick={() => setActiveTab('diagnostics')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  activeTab === 'diagnostics'
                    ? 'bg-slate-950 text-white border-slate-950'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Cloud className="w-4 h-4" />
                <span>Cloud &amp; Supabase Diagnostics</span>
                <span
                  id="tab-diagnostics-live-badge"
                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                    activeTab === 'diagnostics'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  Live Check
                </span>
              </button>
            </div>

            <button
              id="admin-refresh-btn"
              type="button"
              onClick={() => {
                void loadDashboardData();
                if (activeTab === 'diagnostics') {
                  void executeLiveDiagnostics();
                }
              }}
              disabled={isLoadingData || isRunningDiagnostics}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  isLoadingData || isRunningDiagnostics ? 'animate-spin' : ''
                }`}
              />
              <span>Refresh Data</span>
            </button>
          </div>

          {/* TAB PANEL 1: Orders Management (অর্ডারসমূহ) */}
          {activeTab === 'orders' && (
            <div id="panel-orders-management" role="tabpanel" className="p-5 space-y-6">
              {allOrders.length === 0 ? (
                <div
                  id="admin-orders-empty-state"
                  className="py-12 px-4 text-center space-y-2.5 border border-dashed border-slate-200 rounded-xl bg-slate-50/60"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-slate-400 flex items-center justify-center mx-auto">
                    <Inbox className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    No Orders Recorded Yet (0)
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    No customer orders have been placed yet. Real storefront checkout orders from
                    Firestore and local session records will appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Area</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Payment</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {allOrders.map((order) => (
                        <tr key={order.orderId} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4 font-mono font-bold text-emerald-700 whitespace-nowrap">
                            {order.orderId}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-bold text-slate-900">{order.customerName}</p>
                            <p className="text-[11px] font-mono text-slate-500">{order.phone}</p>
                          </td>
                          <td className="py-3 px-4 text-slate-600">{order.unionArea}</td>
                          <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                            {order.createdAt}
                          </td>
                          <td className="py-3 px-4 uppercase font-semibold text-slate-700">
                            {order.paymentMethod}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`text-xs font-bold ${
                                order.status === 'Pending'
                                  ? 'text-amber-700'
                                  : order.status === 'Delivered'
                                  ? 'text-emerald-700'
                                  : 'text-blue-700'
                              }`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-extrabold text-slate-900 tabular-nums whitespace-nowrap">
                            {formatBDT(order.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Revenue Summary & Low-Stock Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
                <div
                  id="admin-revenue-summary"
                  className="lg:col-span-5 rounded-xl border border-slate-200 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-emerald-700" />
                      <h3 className="text-sm font-extrabold text-slate-900">Revenue Summary</h3>
                    </div>
                    <span className="text-xs font-mono text-slate-500">BDT (৳)</span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-slate-600 font-semibold">Total Net Revenue</span>
                    <span
                      id="metric-net-revenue"
                      className="text-2xl font-black text-emerald-800 tabular-nums"
                    >
                      {formatBDT(metrics.revenueSummary.netRevenue)}
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 text-xs">
                    <div className="py-2 flex items-center justify-between">
                      <span className="text-slate-600">Gross Subtotal</span>
                      <span className="font-bold font-mono tabular-nums text-slate-900">
                        {formatBDT(metrics.revenueSummary.grossSubtotal)}
                      </span>
                    </div>
                    <div className="py-2 flex items-center justify-between">
                      <span className="text-slate-600">Delivery Fees</span>
                      <span className="font-bold font-mono tabular-nums text-slate-900">
                        {formatBDT(metrics.revenueSummary.deliveryFees)}
                      </span>
                    </div>
                    <div className="py-2 flex items-center justify-between">
                      <span className="text-slate-600 flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-slate-400" />
                        Cash on Delivery
                      </span>
                      <span className="font-bold font-mono tabular-nums text-slate-900">
                        {formatBDT(metrics.revenueSummary.codRevenue)}
                      </span>
                    </div>
                    <div className="py-2 flex items-center justify-between">
                      <span className="text-slate-600">Mobile Banking (bKash/Nagad/Rocket)</span>
                      <span className="font-bold font-mono tabular-nums text-slate-900">
                        {formatBDT(metrics.revenueSummary.mobileBankingRevenue)}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  id="admin-low-stock-section"
                  className="lg:col-span-7 rounded-xl border border-slate-200 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-rose-600" />
                      <h3 className="text-sm font-extrabold text-slate-900">
                        Low-Stock Products (&le; {metrics.lowStockThreshold} units)
                      </h3>
                    </div>
                    <span className="text-xs font-bold text-rose-700 tabular-nums">
                      {metrics.lowStockProducts.length} items
                    </span>
                  </div>

                  {metrics.lowStockProducts.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-500">
                      All {inventoryProducts.length} catalog items are above the low-stock threshold.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                      {metrics.lowStockProducts.slice(0, 12).map((product) => (
                        <div
                          key={product.id}
                          className="py-2.5 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={product.image}
                              alt={product.title}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{product.title}</p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {product.categoryName} · {formatBDT(product.price)}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono font-extrabold text-rose-700 tabular-nums whitespace-nowrap">
                            {product.stockCount} left
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB PANEL 2: Customers & Users (গ্রাহক তালিকা) */}
          {activeTab === 'customers' && (
            <div id="panel-customers-users" role="tabpanel" className="p-5">
              {realCustomers.length === 0 ? (
                <div
                  id="admin-customers-empty-state"
                  className="py-12 px-4 text-center space-y-2.5 border border-dashed border-slate-200 rounded-xl bg-slate-50/60"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-slate-400 flex items-center justify-center mx-auto">
                    <Users className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    No Customers Listed Yet (0)
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Customer records are built strictly from real orders and registered shopper
                    profiles. As shoppers sign in or place orders, they will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                        <th className="py-3 px-4">Customer Name</th>
                        <th className="py-3 px-4">Contact</th>
                        <th className="py-3 px-4">Area / Union</th>
                        <th className="py-3 px-4">Source</th>
                        <th className="py-3 px-4 text-right">Orders</th>
                        <th className="py-3 px-4 text-right">Total Spent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {realCustomers.map((customer) => (
                        <tr key={customer.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4 font-bold text-slate-900">{customer.name}</td>
                          <td className="py-3 px-4">
                            <p className="font-mono text-slate-800">{customer.phone}</p>
                            {customer.email && (
                              <p className="text-[11px] text-slate-500">{customer.email}</p>
                            )}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{customer.unionArea}</td>
                          <td className="py-3 px-4 text-slate-600">{customer.source}</td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                            {customer.ordersCount}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-extrabold text-emerald-800 tabular-nums">
                            {formatBDT(customer.totalSpent)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB PANEL 3: Cloud & Supabase Diagnostics */}
          {activeTab === 'diagnostics' && (
            <div id="panel-cloud-diagnostics" role="tabpanel" className="p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-700" />
                    <span>Live Cloud &amp; Database Health Diagnostics</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {diagnosticsReport
                      ? `Last live probe completed at ${diagnosticsReport.checkedAt} · Project: ${diagnosticsReport.projectId}`
                      : 'Running live connectivity verification against Firebase Auth, Cloud Firestore, Supabase config, and browser persistence...'}
                  </p>
                </div>

                <button
                  id="run-live-diagnostics-btn"
                  type="button"
                  onClick={() => void executeLiveDiagnostics()}
                  disabled={isRunningDiagnostics}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isRunningDiagnostics ? 'animate-spin' : ''}`}
                  />
                  <span>{isRunningDiagnostics ? 'Checking...' : 'Run Live Check'}</span>
                </button>
              </div>

              {diagnosticsReport ? (
                <>
                  {/* Real Counts Summary */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block">Cloud Firestore Orders</span>
                      <span className="text-lg font-black font-mono tabular-nums text-slate-900">
                        {diagnosticsReport.cloudOrderCount}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block">Inventory Overrides</span>
                      <span className="text-lg font-black font-mono tabular-nums text-slate-900">
                        {diagnosticsReport.cloudProductOverrideCount}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block">Local Browser Orders</span>
                      <span className="text-lg font-black font-mono tabular-nums text-slate-900">
                        {diagnosticsReport.localOrderCount}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block">Active Cart Lines</span>
                      <span className="text-lg font-black font-mono tabular-nums text-slate-900">
                        {diagnosticsReport.localCartCount}
                      </span>
                    </div>
                  </div>

                  {/* Diagnostic Rows */}
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                    {diagnosticsReport.checks.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          {item.status === 'connected' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                          ) : item.status === 'error' ? (
                            <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                          ) : item.status === 'warning' ? (
                            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                          ) : (
                            <Info className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-slate-900">{item.label}</p>
                            <p className="text-xs text-slate-600 mt-0.5 break-words">
                              {item.detail}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 text-xs flex-shrink-0 pl-7 sm:pl-0">
                          {typeof item.latencyMs === 'number' && (
                            <span className="font-mono text-slate-500 tabular-nums">
                              {item.latencyMs} ms
                            </span>
                          )}
                          <span
                            className={`font-bold whitespace-nowrap ${
                              item.status === 'connected'
                                ? 'text-emerald-700'
                                : item.status === 'error'
                                ? 'text-rose-700'
                                : item.status === 'warning'
                                ? 'text-amber-700'
                                : 'text-slate-600'
                            }`}
                          >
                            {item.status === 'connected'
                              ? 'Connected'
                              : item.status === 'error'
                              ? 'Error'
                              : item.status === 'warning'
                              ? 'Warning'
                              : 'Not Configured'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-slate-400" />
                      Firestore Database ID: <strong className="font-mono text-slate-700">{diagnosticsReport.databaseId}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Admin Allowlist Active (2 Approved Gmail Accounts)
                    </span>
                  </div>
                </>
              ) : (
                <div className="py-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
                  <span>Executing live cloud diagnostics...</span>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Modals */}
      <AdminBrandLogosModal
        isOpen={isBrandLogosOpen}
        onClose={() => setIsBrandLogosOpen(false)}
      />

      <AdminAddProductModal
        isOpen={isAddProductOpen}
        firebaseUser={firebaseUser}
        onClose={() => setIsAddProductOpen(false)}
        onSaved={loadDashboardData}
      />
    </div>
  );
};

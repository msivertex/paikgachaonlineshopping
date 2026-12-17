import React, { useEffect, useMemo, useState, useCallback } from 'react';
import type { User } from 'firebase/auth';
import {
  LayoutDashboard,
  TrendingUp,
  ShoppingBag,
  Clock,
  AlertTriangle,
  RefreshCw,
  LogOut,
  ArrowLeft,
  ShieldCheck,
  Package,
  CreditCard,
  Truck,
  CheckCircle2,
  Inbox,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { OrderDetails, Product } from '../types';
import { PRODUCTS } from '../data/products';
import { isAuthorizedAdminUser, signOutAdmin } from '../firebase';
import {
  fetchAdminOrders,
  fetchInventoryWithOverrides,
  recordAdminLogin,
} from '../utils/firestoreOrders';
import {
  computeDashboardMetrics,
  DEFAULT_LOW_STOCK_THRESHOLD,
  mergeOrdersById,
} from '../utils/adminMetrics';

interface AdminDashboardProps {
  firebaseUser: User;
  localOrders: OrderDetails[];
  onExitAdmin: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  firebaseUser,
  localOrders,
  onExitAdmin,
}) => {
  const [cloudOrders, setCloudOrders] = useState<OrderDetails[]>([]);
  const [inventoryProducts, setInventoryProducts] = useState<Product[]>(PRODUCTS);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState<boolean>(false);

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

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  const allOrders = useMemo(
    () => mergeOrdersById(cloudOrders, localOrders),
    [cloudOrders, localOrders]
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

  const formatBDT = (amount: number) => `৳${amount.toLocaleString('en-BD')}`;

  return (
    <div id="admin-dashboard-view" className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-slate-950 text-white border-b border-slate-800 px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-white p-1 rounded-xl">
              <BrandLogo variant="header" imgClassName="h-9 w-auto object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-white">
                  Paikgacha Online Shopping
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Signed in as <span className="text-slate-200 font-medium">{firebaseUser.email}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="admin-refresh-btn"
              type="button"
              onClick={() => void loadDashboardData()}
              disabled={isLoadingData}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors border border-slate-700 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              id="admin-dashboard-storefront-btn"
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors border border-slate-700 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </button>

            <button
              id="admin-signout-btn"
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Dashboard Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Heading Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-1">
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Store Operations Overview</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Admin Dashboard
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live metrics computed strictly from real store orders and catalog inventory.
            </p>
          </div>

          <div className="text-xs text-slate-500 bg-white px-3.5 py-2 rounded-xl border border-slate-200 font-medium">
            Catalog Products: <strong className="text-slate-900">{inventoryProducts.length}</strong> • Low-Stock Threshold: <strong className="text-slate-900">&le; {metrics.lowStockThreshold} units</strong>
          </div>
        </div>

        {loadError && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>{loadError}</span>
          </div>
        )}

        {/* 1. Four Core KPI Cards */}
        <section aria-label="Key Performance Metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Today's Sales */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Today&apos;s Sales
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p id="metric-today-sales" className="text-2xl font-black text-slate-900">
              {formatBDT(metrics.todaySales)}
            </p>
            <p className="text-[11px] text-slate-500">
              {metrics.todayOrderCount === 0
                ? 'No orders placed today yet'
                : `${metrics.todayOrderCount} order${metrics.todayOrderCount === 1 ? '' : 's'} placed today`}
            </p>
          </div>

          {/* Total Orders */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Total Orders
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <p id="metric-total-orders" className="text-2xl font-black text-slate-900">
              {metrics.totalOrders}
            </p>
            <p className="text-[11px] text-slate-500">
              {metrics.totalOrders === 0
                ? 'No orders recorded yet'
                : `${metrics.deliveredOrdersCount} delivered • ${metrics.confirmedOrdersCount} confirmed`}
            </p>
          </div>

          {/* Pending Orders Count */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Pending Orders
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p id="metric-pending-orders" className="text-2xl font-black text-slate-900">
              {metrics.pendingOrdersCount}
            </p>
            <p className="text-[11px] text-slate-500">
              {metrics.pendingOrdersCount === 0
                ? 'No pending orders awaiting confirmation'
                : 'Awaiting confirmation or dispatch'}
            </p>
          </div>

          {/* Low-Stock Products Count */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Low-Stock Products
              </span>
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <p id="metric-low-stock-count" className="text-2xl font-black text-slate-900">
              {metrics.lowStockProducts.length}
            </p>
            <p className="text-[11px] text-slate-500">
              Items with &le; {metrics.lowStockThreshold} units remaining
            </p>
          </div>
        </section>

        {/* 2. Revenue Summary & Low-Stock Products Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Revenue Summary */}
          <section
            id="admin-revenue-summary"
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Revenue Summary
                </h3>
              </div>
              <span className="text-[11px] font-semibold text-slate-500">
                BDT (৳)
              </span>
            </div>

            <div className="p-5 space-y-4 flex-1">
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  Total Net Revenue
                </span>
                <p id="metric-net-revenue" className="text-3xl font-black text-emerald-900 mt-1">
                  {formatBDT(metrics.revenueSummary.netRevenue)}
                </p>
                <p className="text-[11px] text-emerald-700 mt-1">
                  Average Order Value: <strong>{formatBDT(metrics.revenueSummary.averageOrderValue)}</strong>
                </p>
              </div>

              <div className="divide-y divide-slate-100 text-xs">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-600">Gross Product Subtotal</span>
                  <span className="font-bold text-slate-900">
                    {formatBDT(metrics.revenueSummary.grossSubtotal)}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-600">Delivery Fees Collected</span>
                  <span className="font-bold text-slate-900">
                    {formatBDT(metrics.revenueSummary.deliveryFees)}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-600">Discounts Applied</span>
                  <span className="font-bold text-rose-700">
                    -{formatBDT(metrics.revenueSummary.discounts)}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-slate-400" />
                    Cash on Delivery (COD)
                  </span>
                  <span className="font-bold text-slate-900">
                    {formatBDT(metrics.revenueSummary.codRevenue)}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
                    Mobile Banking (bKash / Nagad / Rocket)
                  </span>
                  <span className="font-bold text-slate-900">
                    {formatBDT(metrics.revenueSummary.mobileBankingRevenue)}
                  </span>
                </div>
              </div>

              {metrics.totalOrders === 0 && (
                <div className="p-3 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-[11px] text-slate-500 text-center">
                  Revenue figures will populate automatically as real storefront orders are placed.
                </div>
              )}
            </div>
          </section>

          {/* Low-Stock Products List */}
          <section
            id="admin-low-stock-section"
            className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-rose-600" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Low-Stock Products
                </h3>
              </div>
              <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                {metrics.lowStockProducts.length} Alert{metrics.lowStockProducts.length === 1 ? '' : 's'}
              </span>
            </div>

            {metrics.lowStockProducts.length === 0 ? (
              <div className="p-10 text-center space-y-2 flex-1 flex flex-col items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                <p className="text-sm font-bold text-slate-800">All products are well stocked</p>
                <p className="text-xs text-slate-500">
                  No catalog products are currently at or below {metrics.lowStockThreshold} units.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 flex-1">
                {metrics.lowStockProducts.map((product) => (
                  <div
                    key={product.id}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-12 h-12 rounded-xl object-cover bg-slate-100 border border-slate-200 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                          {product.title}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {product.categoryName} • {product.unit} • {formatBDT(product.price)}
                        </p>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-extrabold border ${
                          product.stockCount <= 25
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {product.stockCount} left
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* 3. Real Orders Table (Clean Empty State when 0 Orders Exist) */}
        <section
          id="admin-orders-section"
          className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-extrabold text-slate-900">
                Recent Orders ({allOrders.length})
              </h3>
            </div>
            <span className="text-[11px] text-slate-500">
              Showing real orders from Firestore &amp; Storefront
            </span>
          </div>

          {allOrders.length === 0 ? (
            <div id="admin-orders-empty-state" className="p-10 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Inbox className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">No orders yet</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No customer orders have been placed yet. Once orders are submitted through checkout, they will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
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
                      <td className="py-3 px-4 font-mono font-bold text-emerald-700">
                        {order.orderId}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">{order.customerName}</p>
                        <p className="text-[11px] text-slate-500">{order.phone}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{order.unionArea}</td>
                      <td className="py-3 px-4 text-slate-600">{order.createdAt}</td>
                      <td className="py-3 px-4 uppercase font-semibold text-slate-700">
                        {order.paymentMethod}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            order.status === 'Pending'
                              ? 'bg-amber-100 text-amber-800'
                              : order.status === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-slate-900">
                        {formatBDT(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

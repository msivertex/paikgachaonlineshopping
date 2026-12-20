import React, { useEffect, useMemo, useState, useCallback } from 'react';
import type { User } from 'firebase/auth';
import {
  Crown,
  Plus,
  Image as ImageIcon,
  LogOut,
  X,
  ArrowLeft,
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
  Search,
  Eye,
  FileText,
  History,
  Pencil,
  Trash2,
  Layers,
  Tag,
  Settings,
  Shield,
  ShieldAlert,
  Lock,
  Save,
  MessageSquare,
  EyeOff,
  Star,
} from 'lucide-react';
import { Category, OrderDetails, OrderStatus, Product, ProductReview, UserProfile } from '../types';
import {
  getAdminRole,
  getAdminRoleLabel,
  isAuthorizedAdminUser,
  isMasterAdmin,
  MASTER_ADMIN_EMAIL,
  MASTER_ONLY_ADMIN_TABS,
  signOutAdmin,
  SUPER_ADMIN_EMAIL,
  type AdminCommandTab,
} from '../firebase';
import {
  fetchAdminOrders,
  recordAdminLogin,
  runLiveCloudDiagnostics,
  updateAdminOrderStatus,
  type CloudDiagnosticsReport,
} from '../utils/firestoreOrders';
import {
  fetchAllReviewsForAdmin,
  setReviewHiddenByAdmin,
} from '../utils/firestoreReviews';
import {
  DEFAULT_SHOP_SETTINGS,
  fetchMasterAdminAuditRecords,
  fetchMasterShopSettings,
  saveMasterShopSettings,
  type AdminAuditRecord,
  type ShopSettingsData,
} from '../utils/masterAdminSettings';
import type { RealtimeSyncMode } from '../utils/supabaseProducts';
import {
  computeDashboardMetrics,
  DEFAULT_LOW_STOCK_THRESHOLD,
  extractRealCustomers,
  mergeOrdersById,
} from '../utils/adminMetrics';
import { AdminBrandLogosModal } from './AdminBrandLogosModal';
import { AdminProductFormModal } from './AdminProductFormModal';
import { AdminCategoryFormModal } from './AdminCategoryFormModal';
import { AdminDeleteConfirmModal } from './AdminDeleteConfirmModal';
import {
  AdminOrderPreviewModal,
  getStatusColorClasses,
} from './AdminOrderPreviewModal';
import { AdminCustomerHistoryModal } from './AdminCustomerHistoryModal';
import { InvoiceModal } from './InvoiceModal';
import { handleProductImageError, resolveProductImageUrl } from '../utils/productImages';

type CatalogSubView = 'products' | 'categories';
type OrderStatusFilter = 'All' | OrderStatus;

const ORDER_STATUS_FILTERS: OrderStatusFilter[] = [
  'All',
  'Pending',
  'Confirmed',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Returned',
];

interface AdminDashboardProps {
  firebaseUser: User;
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
  onExitAdmin: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  firebaseUser,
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
  onExitAdmin,
}) => {
  const adminRole = getAdminRole(firebaseUser);
  const adminRoleLabel = getAdminRoleLabel(adminRole);
  const isMaster = isMasterAdmin(firebaseUser);

  const [activeTab, setActiveTab] = useState<AdminCommandTab>(initialTab);
  const isMasterSectionDenied = MASTER_ONLY_ADMIN_TABS.includes(activeTab) && !isMaster;
  const [cloudOrders, setCloudOrders] = useState<OrderDetails[]>([]);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState<boolean>(false);

  // Orders Management state
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatusFilter>('All');
  const [orderSearchQuery, setOrderSearchQuery] = useState<string>('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<boolean>(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<OrderDetails | null>(null);

  // Products & Categories Management state
  const [catalogSubView, setCatalogSubView] = useState<CatalogSubView>('products');
  const [productSearchQuery, setProductSearchQuery] = useState<string>('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>('all');
  const [showLowStockOnly, setShowLowStockOnly] = useState<boolean>(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState<boolean>(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catalogFeedback, setCatalogFeedback] = useState<string | null>(null);

  // Customers & Users state
  const [customerSearchQuery, setCustomerSearchQuery] = useState<string>('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // Customer Reviews Moderation state (both Master Admin & Super Admin)
  const [adminReviews, setAdminReviews] = useState<ProductReview[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState<boolean>(false);
  const [reviewsLoaded, setReviewsLoaded] = useState<boolean>(false);
  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [reviewModerationFeedback, setReviewModerationFeedback] = useState<string | null>(null);
  const [reviewVisibilityFilter, setReviewVisibilityFilter] = useState<'all' | 'visible' | 'hidden'>('all');
  const [reviewSearchQuery, setReviewSearchQuery] = useState<string>('');
  const [togglingReviewId, setTogglingReviewId] = useState<string | null>(null);

  // Utility Modals
  const [isBrandLogosOpen, setIsBrandLogosOpen] = useState<boolean>(false);

  // Live Diagnostics state (Master Admin only)
  const [diagnosticsReport, setDiagnosticsReport] = useState<CloudDiagnosticsReport | null>(null);
  const [isRunningDiagnostics, setIsRunningDiagnostics] = useState<boolean>(false);

  // Master-Only Shop Settings state
  const [shopSettings, setShopSettings] = useState<ShopSettingsData>(DEFAULT_SHOP_SETTINGS);
  const [isLoadingSettings, setIsLoadingSettings] = useState<boolean>(false);
  const [isSavingSettings, setIsSavingSettings] = useState<boolean>(false);
  const [settingsLoaded, setSettingsLoaded] = useState<boolean>(false);
  const [settingsFeedback, setSettingsFeedback] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  // Master-Only Admin Audit Log state
  const [adminAuditRecords, setAdminAuditRecords] = useState<AdminAuditRecord[]>([]);
  const [isLoadingAdminAudit, setIsLoadingAdminAudit] = useState<boolean>(false);
  const [adminAuditLoaded, setAdminAuditLoaded] = useState<boolean>(false);
  const [adminAuditError, setAdminAuditError] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadDashboardData = useCallback(async () => {
    if (!isAuthorizedAdminUser(firebaseUser)) return;
    setIsLoadingData(true);
    setLoadError(null);
    try {
      await recordAdminLogin(firebaseUser);
      const [ordersFromFirestore] = await Promise.all([
        fetchAdminOrders(firebaseUser, catalogProducts),
        onRefreshCatalog(),
      ]);
      setCloudOrders(ordersFromFirestore);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? 'Could not sync cloud records right now. Showing available store data.'
          : 'Failed to load dashboard data.'
      );
    } finally {
      setIsLoadingData(false);
    }
  }, [firebaseUser, catalogProducts, onRefreshCatalog]);

  const executeLiveDiagnostics = useCallback(async () => {
    if (!isMasterAdmin(firebaseUser)) return;
    setIsRunningDiagnostics(true);
    try {
      const report = await runLiveCloudDiagnostics(firebaseUser, realtimeSyncMode);
      setDiagnosticsReport(report);
    } finally {
      setIsRunningDiagnostics(false);
    }
  }, [firebaseUser, realtimeSyncMode]);

  const loadMasterSettings = useCallback(async () => {
    if (!isMasterAdmin(firebaseUser)) return;
    setIsLoadingSettings(true);
    setSettingsError(null);
    try {
      const data = await fetchMasterShopSettings(firebaseUser);
      setShopSettings(data);
      setSettingsLoaded(true);
    } catch (err) {
      setSettingsError(
        err instanceof Error ? err.message : 'Unable to load shop settings from Firestore.'
      );
    } finally {
      setIsLoadingSettings(false);
    }
  }, [firebaseUser]);

  const handleSaveShopSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMasterAdmin(firebaseUser)) {
      setSettingsError('Access denied: Only Master Admin can save shop settings.');
      return;
    }
    setIsSavingSettings(true);
    setSettingsFeedback(null);
    setSettingsError(null);
    try {
      const saved = await saveMasterShopSettings(firebaseUser, shopSettings);
      setShopSettings(saved);
      setSettingsFeedback('Shop settings saved to Cloud Firestore.');
    } catch (err) {
      setSettingsError(
        err instanceof Error ? err.message : 'Failed to save shop settings.'
      );
    } finally {
      setIsSavingSettings(false);
    }
  };

  const loadMasterAdminAudit = useCallback(async () => {
    if (!isMasterAdmin(firebaseUser)) return;
    setIsLoadingAdminAudit(true);
    setAdminAuditError(null);
    try {
      const records = await fetchMasterAdminAuditRecords(firebaseUser);
      setAdminAuditRecords(records);
      setAdminAuditLoaded(true);
    } catch (err) {
      setAdminAuditError(
        err instanceof Error ? err.message : 'Unable to load administrator session records.'
      );
    } finally {
      setIsLoadingAdminAudit(false);
    }
  }, [firebaseUser]);

  const loadAdminReviews = useCallback(async () => {
    if (!isAuthorizedAdminUser(firebaseUser)) return;
    setIsLoadingReviews(true);
    setReviewsError(null);
    try {
      const list = await fetchAllReviewsForAdmin(firebaseUser);
      setAdminReviews(list);
      setReviewsLoaded(true);
    } catch (err) {
      setReviewsError(
        err instanceof Error ? err.message : 'Unable to load customer reviews from Firestore.'
      );
    } finally {
      setIsLoadingReviews(false);
    }
  }, [firebaseUser]);

  const handleToggleReviewVisibility = async (review: ProductReview) => {
    if (!isAuthorizedAdminUser(firebaseUser)) return;
    const nextHidden = !review.isHidden;
    setTogglingReviewId(review.reviewId);
    setReviewModerationFeedback(null);
    setReviewsError(null);
    try {
      const updated = await setReviewHiddenByAdmin(firebaseUser, review, nextHidden);
      setAdminReviews((prev) =>
        prev.map((item) => (item.reviewId === updated.reviewId ? updated : item))
      );
      setReviewModerationFeedback(
        nextHidden
          ? `Review by ${review.customerName} is now hidden from the storefront and rating aggregates.`
          : `Review by ${review.customerName} is now visible on the storefront again.`
      );
      onReviewsModerated?.();
    } catch (err) {
      setReviewsError(
        err instanceof Error ? err.message : 'Failed to update review visibility.'
      );
    } finally {
      setTogglingReviewId(null);
    }
  };

  useEffect(() => {
    void loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser]);

  useEffect(() => {
    if (activeTab === 'reviews' && !reviewsLoaded && !isLoadingReviews) {
      void loadAdminReviews();
    }
  }, [activeTab, reviewsLoaded, isLoadingReviews, loadAdminReviews]);

  useEffect(() => {
    if (!isMaster) return;
    if (activeTab === 'diagnostics' && !diagnosticsReport && !isRunningDiagnostics) {
      void executeLiveDiagnostics();
    } else if (activeTab === 'settings' && !settingsLoaded && !isLoadingSettings) {
      void loadMasterSettings();
    } else if (activeTab === 'admins' && !adminAuditLoaded && !isLoadingAdminAudit) {
      void loadMasterAdminAudit();
    }
  }, [
    isMaster,
    activeTab,
    diagnosticsReport,
    isRunningDiagnostics,
    executeLiveDiagnostics,
    settingsLoaded,
    isLoadingSettings,
    loadMasterSettings,
    adminAuditLoaded,
    isLoadingAdminAudit,
    loadMasterAdminAudit,
  ]);

  const allOrders = useMemo(
    () => mergeOrdersById(cloudOrders, localOrders),
    [cloudOrders, localOrders]
  );

  const realCustomers = useMemo(
    () => extractRealCustomers(allOrders, localUser),
    [allOrders, localUser]
  );

  const metrics = useMemo(
    () => computeDashboardMetrics(allOrders, catalogProducts, DEFAULT_LOW_STOCK_THRESHOLD),
    [allOrders, catalogProducts]
  );

  const filteredCatalogProducts = useMemo(() => {
    const q = productSearchQuery.trim().toLowerCase();
    return catalogProducts.filter((prod) => {
      if (productCategoryFilter !== 'all' && prod.category !== productCategoryFilter) {
        return false;
      }
      if (showLowStockOnly && prod.stockCount > DEFAULT_LOW_STOCK_THRESHOLD) {
        return false;
      }
      if (!q) return true;
      return (
        prod.title.toLowerCase().includes(q) ||
        prod.banglaTitle.toLowerCase().includes(q) ||
        prod.id.toLowerCase().includes(q) ||
        prod.categoryName.toLowerCase().includes(q) ||
        prod.origin.toLowerCase().includes(q)
      );
    });
  }, [catalogProducts, productSearchQuery, productCategoryFilter, showLowStockOnly]);

  const openAddProductModal = () => {
    setCatalogFeedback(null);
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setCatalogFeedback(null);
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  const openAddCategoryModal = () => {
    setCatalogFeedback(null);
    setEditingCategory(null);
    setIsCategoryModalOpen(true);
  };

  const openEditCategoryModal = (category: Category) => {
    setCatalogFeedback(null);
    setEditingCategory(category);
    setIsCategoryModalOpen(true);
  };

  // Order status counts for filter bar
  const orderCountByStatus = useMemo(() => {
    const counts: Record<OrderStatusFilter, number> = {
      All: allOrders.length,
      Pending: 0,
      Confirmed: 0,
      Packed: 0,
      Shipped: 0,
      'Out for Delivery': 0,
      Delivered: 0,
      Cancelled: 0,
      Returned: 0,
      Dispatched: 0,
    };
    for (const order of allOrders) {
      if (order.status === 'Dispatched') {
        counts.Shipped += 1;
      } else if (order.status in counts) {
        counts[order.status] += 1;
      }
    }
    return counts;
  }, [allOrders]);

  const filteredOrders = useMemo(() => {
    const q = orderSearchQuery.trim().toLowerCase();
    return allOrders.filter((order) => {
      const matchesStatus =
        orderStatusFilter === 'All' ||
        order.status === orderStatusFilter ||
        (orderStatusFilter === 'Shipped' && order.status === 'Dispatched');
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        order.orderId.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        order.unionArea.toLowerCase().includes(q)
      );
    });
  }, [allOrders, orderStatusFilter, orderSearchQuery]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearchQuery.trim().toLowerCase();
    if (!q) return realCustomers;
    return realCustomers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.email ? c.email.toLowerCase().includes(q) : false)
    );
  }, [realCustomers, customerSearchQuery]);

  const selectedOrder = useMemo(
    () => (selectedOrderId ? allOrders.find((o) => o.orderId === selectedOrderId) || null : null),
    [allOrders, selectedOrderId]
  );

  const selectedCustomer = useMemo(
    () =>
      selectedCustomerId
        ? realCustomers.find((c) => c.id === selectedCustomerId) || null
        : null,
    [realCustomers, selectedCustomerId]
  );

  const handleOpenOrderPreview = (order: OrderDetails) => {
    setStatusFeedback(null);
    setStatusError(null);
    setSelectedOrderId(order.orderId);
  };

  const handleChangeOrderStatus = async (order: OrderDetails, nextStatus: OrderStatus) => {
    if (order.status === nextStatus || isUpdatingStatus) return;
    setIsUpdatingStatus(true);
    setStatusFeedback(null);
    setStatusError(null);

    try {
      const result = await updateAdminOrderStatus(firebaseUser, order, nextStatus);

      // Keep cloudOrders state and localOrders/localStorage state immediately in sync
      setCloudOrders((prev) =>
        prev.map((item) =>
          item.orderId === order.orderId ? { ...item, status: nextStatus } : item
        )
      );
      onUpdateLocalOrderStatus(order.orderId, nextStatus);

      setStatusFeedback(
        result === 'cloud_updated'
          ? `Order ${order.orderId} updated to "${nextStatus}" and saved to Cloud Firestore.`
          : `Order ${order.orderId} updated to "${nextStatus}" and saved.`
      );
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? `Failed to save status update: ${err.message}`
          : 'Failed to save order status update.'
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  };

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
    <div
      id="super-admin-command-center"
      className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans"
    >
      {/* 1. COMMAND CENTER HEADER */}
      <header
        id="command-center-header"
        className="sticky top-0 z-30 bg-slate-950 text-white border-b border-slate-800 px-3 sm:px-6 py-3 sm:py-4"
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
            <button
              id="admin-back-btn"
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 transition-colors shrink-0 cursor-pointer"
              aria-label="Back to Storefront"
              title="Back to Storefront"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div
              className={`hidden sm:flex w-10 h-10 rounded-xl border items-center justify-center flex-shrink-0 ${
                isMaster
                  ? 'bg-amber-400/15 border-amber-400/40 text-amber-400'
                  : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
              }`}
            >
              {isMaster ? <Crown className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                <h1 className="text-sm sm:text-lg font-extrabold tracking-tight text-white break-words">
                  {isMaster ? 'Master Admin Command Center' : 'Super Admin Command Center'}
                </h1>
                {adminRoleLabel && (
                  <span
                    id="admin-header-role-badge"
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider shrink-0 ${
                      isMaster
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-emerald-500 text-slate-950'
                    }`}
                  >
                    {isMaster ? (
                      <Crown className="w-3 h-3" />
                    ) : (
                      <ShieldCheck className="w-3 h-3" />
                    )}
                    <span>{adminRoleLabel}</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 break-words">
                MSI VERTEX Administration • Paikgacha, Khulna
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              id="admin-logout-btn"
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 sm:px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isSigningOut ? 'Logging out...' : 'Logout'}</span>
            </button>

            <button
              id="admin-close-btn"
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 transition-colors shrink-0 cursor-pointer"
              aria-label="Close Command Center and return to Storefront"
              title="Close Command Center"
            >
              <X className="w-5 h-5" />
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
          className="rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 border border-emerald-800/80 text-white p-4 sm:p-6 shadow-md"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5">
            <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border flex items-center justify-center flex-shrink-0 ${
                  isMaster
                    ? 'bg-amber-400/15 border-amber-400/40 text-amber-300'
                    : 'bg-emerald-400/15 border-emerald-400/40 text-emerald-200'
                }`}
              >
                {isMaster ? <Crown className="w-6 h-6 sm:w-7 sm:h-7" /> : <ShieldCheck className="w-6 h-6 sm:w-7 sm:h-7" />}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <h2
                    id="admin-profile-name"
                    className="text-base sm:text-xl font-extrabold text-white tracking-tight break-words"
                  >
                    MSI Vertex
                  </h2>
                  <span className="text-xs font-bold text-amber-300 break-words whitespace-normal">
                    {isMaster ? 'Full Control Access' : 'Daily Shop Access'}
                  </span>
                </div>
                <p className="text-xs text-emerald-300/85 break-words">
                  Verified Google {isMaster ? 'MASTER ADMIN' : 'SUPER ADMIN'} Session · Paikgacha Online Shopping
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 flex-shrink-0">
              <button
                id="admin-add-new-product-btn"
                type="button"
                onClick={openAddProductModal}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-extrabold shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Add New Product</span>
              </button>

              {isMaster && (
                <button
                  id="admin-brand-logos-btn"
                  type="button"
                  onClick={() => setIsBrandLogosOpen(true)}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold border border-emerald-400/40 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Brand Logos</span>
                </button>
              )}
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
                ? '0 active orders today'
                : `${metrics.todayOrderCount} active order${metrics.todayOrderCount === 1 ? '' : 's'} today`}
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
              &le; {metrics.lowStockThreshold} units · {catalogProducts.length} products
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
              className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 no-scrollbar"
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

              {/* Tab 2: Products & Categories */}
              <button
                id="tab-products-catalog"
                role="tab"
                type="button"
                aria-selected={activeTab === 'products'}
                onClick={() => setActiveTab('products')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  activeTab === 'products'
                    ? 'bg-slate-950 text-white border-slate-950'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Products &amp; Categories (পণ্য ও ক্যাটেগরি)</span>
                <span
                  id="tab-products-count"
                  className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold tabular-nums ${
                    activeTab === 'products'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  {catalogProducts.length}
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

              {/* Tab 4: Customer Reviews Moderation (Master Admin + Super Admin) */}
              <button
                id="tab-reviews-moderation"
                role="tab"
                type="button"
                aria-selected={activeTab === 'reviews'}
                onClick={() => setActiveTab('reviews')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  activeTab === 'reviews'
                    ? 'bg-slate-950 text-white border-slate-950'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Reviews (রিভিউ)</span>
                <span
                  id="tab-reviews-count"
                  className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold tabular-nums ${
                    activeTab === 'reviews'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  {adminReviews.length}
                </span>
              </button>

              {/* Master Admin Exclusive Tabs: Shop Settings, Admin Management, Cloud & Diagnostics */}
              {isMaster && (
                <>
                  <button
                    id="tab-shop-settings"
                    role="tab"
                    type="button"
                    aria-selected={activeTab === 'settings'}
                    onClick={() => setActiveTab('settings')}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      activeTab === 'settings'
                        ? 'bg-slate-950 text-white border-slate-950'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Settings className="w-4 h-4" />
                    <span>Shop Settings</span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                        activeTab === 'settings'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      Master
                    </span>
                  </button>

                  <button
                    id="tab-admin-management"
                    role="tab"
                    type="button"
                    aria-selected={activeTab === 'admins'}
                    onClick={() => setActiveTab('admins')}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      activeTab === 'admins'
                        ? 'bg-slate-950 text-white border-slate-950'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                    <span>Admin Management</span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                        activeTab === 'admins'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      Master
                    </span>
                  </button>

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
                    <span>Cloud &amp; Diagnostics</span>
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
                </>
              )}
            </div>

            <button
              id="admin-refresh-btn"
              type="button"
              onClick={() => {
                void loadDashboardData();
                if (activeTab === 'reviews') {
                  void loadAdminReviews();
                } else if (isMaster && activeTab === 'diagnostics') {
                  void executeLiveDiagnostics();
                } else if (isMaster && activeTab === 'settings') {
                  void loadMasterSettings();
                } else if (isMaster && activeTab === 'admins') {
                  void loadMasterAdminAudit();
                }
              }}
              disabled={
                isLoadingData ||
                isLoadingReviews ||
                isRunningDiagnostics ||
                isLoadingSettings ||
                isLoadingAdminAudit
              }
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  isLoadingData ||
                  isLoadingReviews ||
                  isRunningDiagnostics ||
                  isLoadingSettings ||
                  isLoadingAdminAudit
                    ? 'animate-spin'
                    : ''
                }`}
              />
              <span>Refresh Data</span>
            </button>
          </div>

          {/* MASTER-ONLY ACCESS DENIED GUARD (Enforced if Super Admin navigates to a Master-only section) */}
          {isMasterSectionDenied && (
            <div
              id="master-only-access-denied"
              role="alert"
              className="p-8 sm:p-10 text-center max-w-lg mx-auto space-y-4"
            >
              <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-rose-100 text-rose-800 text-[10px] font-black uppercase tracking-wider">
                  <Lock className="w-3 h-3" />
                  <span>Master Admin Exclusive</span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Access Denied — Master Admin Only
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Shop Settings, Admin Management, and Cloud &amp; Diagnostics are strictly
                  restricted to the Master Admin account ({MASTER_ADMIN_EMAIL}). Your signed-in
                  Super Admin account ({firebaseUser.email}) has full access to daily shop
                  operations: Orders, Products, Customers, and Invoices.
                </p>
              </div>
              <button
                id="denied-return-orders-btn"
                type="button"
                onClick={() => setActiveTab('orders')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Return to Orders Management</span>
              </button>
            </div>
          )}

          {/* TAB PANEL 1: Full Orders Management (অর্ডারসমূহ) */}
          {!isMasterSectionDenied && activeTab === 'orders' && (
            <div id="panel-orders-management" role="tabpanel" className="p-5 space-y-5">
              {/* Status Filter Bar + Order Search */}
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                <div
                  id="orders-status-filter-bar"
                  className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0"
                >
                  {ORDER_STATUS_FILTERS.map((status) => {
                    const count = orderCountByStatus[status] ?? 0;
                    const isActive = orderStatusFilter === status;
                    return (
                      <button
                        key={status}
                        id={`filter-status-${status.toLowerCase()}`}
                        type="button"
                        onClick={() => setOrderStatusFilter(status)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span>{status}</span>
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            isActive ? 'text-emerald-100' : 'text-slate-500'
                          }`}
                        >
                          ({count})
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full xl:w-72 flex-shrink-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-orders-search-input"
                    type="text"
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    placeholder="Search order ID, name, mobile..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
                  />
                  {orderSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setOrderSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label="Clear order search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Orders Table or Empty State */}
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
              ) : filteredOrders.length === 0 ? (
                <div className="py-10 px-4 text-center space-y-2 border border-dashed border-slate-200 rounded-xl bg-slate-50/60">
                  <p className="text-sm font-bold text-slate-800">
                    No orders match the current filter
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderStatusFilter('All');
                      setOrderSearchQuery('');
                    }}
                    className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Items</th>
                        <th className="py-3 px-4">Area</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Payment</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Total</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.map((order) => (
                        <tr
                          key={order.orderId}
                          onClick={() => handleOpenOrderPreview(order)}
                          className="hover:bg-emerald-50/40 cursor-pointer transition-colors"
                        >
                          <td className="py-3 px-4 font-mono font-bold text-emerald-700 whitespace-nowrap">
                            {order.orderId}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-bold text-slate-900">{order.customerName}</p>
                            <p className="text-[11px] font-mono text-slate-500">{order.phone}</p>
                          </td>
                          <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                            {order.items.length} item{order.items.length === 1 ? '' : 's'}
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
                              className={`inline-flex px-2.5 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${getStatusColorClasses(
                                order.status
                              )}`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-extrabold text-slate-900 tabular-nums whitespace-nowrap">
                            {formatBDT(order.total)}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenOrderPreview(order);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Preview</span>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setInvoiceOrder(order);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold transition-colors cursor-pointer"
                                title="Open Invoice"
                              >
                                <FileText className="w-3 h-3" />
                                <span>Invoice</span>
                              </button>
                            </div>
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
                      All {catalogProducts.length} catalog items are above the low-stock threshold.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                      {metrics.lowStockProducts.slice(0, 12).map((product) => (
                        <div
                          key={product.id}
                          onClick={() => openEditProductModal(product)}
                          className="py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-slate-50 px-1.5 rounded-lg cursor-pointer transition-colors"
                          title="Click to edit stock or product details"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={resolveProductImageUrl(product.image, product)}
                              alt={product.title}
                              referrerPolicy="no-referrer"
                              onError={(e) => handleProductImageError(e, product)}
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

          {/* TAB PANEL: Full Products, Stock & Categories Management */}
          {activeTab === 'products' && (
            <div id="panel-products-catalog" role="tabpanel" className="p-5 space-y-5">
              {/* Sub-view switcher & primary CTA */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200 self-start">
                  <button
                    id="subtab-products-list"
                    type="button"
                    onClick={() => setCatalogSubView('products')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      catalogSubView === 'products'
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>Products ({catalogProducts.length})</span>
                  </button>
                  <button
                    id="subtab-categories-list"
                    type="button"
                    onClick={() => setCatalogSubView('categories')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      catalogSubView === 'categories'
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Categories ({catalogCategories.length})</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {catalogSubView === 'products' ? (
                    <button
                      id="catalog-add-product-btn"
                      type="button"
                      onClick={openAddProductModal}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Product</span>
                    </button>
                  ) : (
                    <button
                      id="catalog-add-category-btn"
                      type="button"
                      onClick={openAddCategoryModal}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Category</span>
                    </button>
                  )}
                </div>
              </div>

              {catalogFeedback && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{catalogFeedback}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setCatalogFeedback(null)}
                    className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
                    aria-label="Dismiss notification"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* SUB-VIEW 1: Products + Stock & Low-Stock Badges */}
              {catalogSubView === 'products' && (
                <div className="space-y-4">
                  {/* Search, Category Filter & Low-Stock Toggle */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5 flex-1">
                      <div className="relative flex-1 min-w-[210px] max-w-sm">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="admin-products-search-input"
                          type="text"
                          value={productSearchQuery}
                          onChange={(e) => setProductSearchQuery(e.target.value)}
                          placeholder="Search title, Bangla name, origin..."
                          className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
                        />
                        {productSearchQuery && (
                          <button
                            type="button"
                            onClick={() => setProductSearchQuery('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                            aria-label="Clear product search"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <select
                        id="admin-products-category-filter"
                        value={productCategoryFilter}
                        onChange={(e) => setProductCategoryFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:border-emerald-600 max-w-xs"
                      >
                        <option value="all">All Categories ({catalogCategories.length})</option>
                        {catalogCategories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name} ({cat.itemCount})
                          </option>
                        ))}
                      </select>

                      <button
                        id="admin-products-lowstock-toggle"
                        type="button"
                        onClick={() => setShowLowStockOnly((v) => !v)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          showLowStockOnly
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-rose-300'
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>
                          Low Stock Only ({metrics.lowStockProducts.length})
                        </span>
                      </button>
                    </div>

                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      Showing {filteredCatalogProducts.length} of {catalogProducts.length} products
                    </span>
                  </div>

                  {/* Product Management Table */}
                  {filteredCatalogProducts.length === 0 ? (
                    <div className="py-12 px-4 text-center space-y-2 border border-dashed border-slate-200 rounded-xl bg-slate-50/60">
                      <Package className="w-8 h-8 text-slate-400 mx-auto" />
                      <p className="text-sm font-bold text-slate-800">
                        No products match the current filter
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setProductSearchQuery('');
                          setProductCategoryFilter('all');
                          setShowLowStockOnly(false);
                        }}
                        className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        Reset product filters
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                            <th className="py-3 px-4">Product</th>
                            <th className="py-3 px-4">Category</th>
                            <th className="py-3 px-4">Pack / Origin</th>
                            <th className="py-3 px-4 text-right">Price</th>
                            <th className="py-3 px-4">Stock Status</th>
                            <th className="py-3 px-4">Badges</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredCatalogProducts.map((product) => {
                            const isOutOfStock = product.stockCount <= 0;
                            const isLowStock =
                              !isOutOfStock &&
                              product.stockCount <= DEFAULT_LOW_STOCK_THRESHOLD;

                            return (
                              <tr
                                key={product.id}
                                className="hover:bg-slate-50/80 transition-colors"
                              >
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-3 min-w-[220px]">
                                    <img
                                      src={resolveProductImageUrl(product.image, product)}
                                      alt={product.title}
                                      referrerPolicy="no-referrer"
                                      onError={(e) => handleProductImageError(e, product)}
                                      className="w-11 h-11 rounded-lg object-cover border border-slate-200 flex-shrink-0 bg-slate-100"
                                    />
                                    <div className="min-w-0">
                                      <p className="font-bold text-slate-900 line-clamp-1">
                                        {product.title}
                                      </p>
                                      <p className="text-[11px] text-slate-500 line-clamp-1">
                                        {product.banglaTitle}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-4 text-slate-700 font-medium max-w-[170px]">
                                  <span className="line-clamp-2">{product.categoryName}</span>
                                </td>
                                <td className="py-3 px-4 text-slate-600 max-w-[160px]">
                                  <p className="font-semibold text-slate-800 truncate">
                                    {product.unit}
                                  </p>
                                  <p className="text-[11px] text-slate-500 truncate">
                                    {product.origin}
                                  </p>
                                </td>
                                <td className="py-3 px-4 text-right whitespace-nowrap font-mono tabular-nums">
                                  <p className="font-extrabold text-slate-900">
                                    {formatBDT(product.price)}
                                  </p>
                                  {product.originalPrice && product.originalPrice > product.price && (
                                    <p className="text-[11px] text-slate-400 line-through">
                                      {formatBDT(product.originalPrice)}
                                    </p>
                                  )}
                                </td>
                                <td className="py-3 px-4 whitespace-nowrap">
                                  <div className="flex flex-col items-start gap-1">
                                    <span className="font-mono font-extrabold text-slate-900 tabular-nums">
                                      {product.stockCount} units
                                    </span>
                                    {isOutOfStock ? (
                                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-extrabold uppercase tracking-wide">
                                        Out of Stock
                                      </span>
                                    ) : isLowStock ? (
                                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-extrabold uppercase tracking-wide">
                                        Low Stock
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                                        Healthy Stock
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="flex flex-wrap gap-1 max-w-[140px]">
                                    {product.isFeatured && (
                                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-bold">
                                        Featured
                                      </span>
                                    )}
                                    {product.isBestSeller && (
                                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                                        Best Seller
                                      </span>
                                    )}
                                    {product.isTrending && (
                                      <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-900 text-[10px] font-bold">
                                        Trending
                                      </span>
                                    )}
                                    {!product.isFeatured &&
                                      !product.isBestSeller &&
                                      !product.isTrending && (
                                        <span className="text-[11px] text-slate-400">—</span>
                                      )}
                                  </div>
                                </td>
                                <td className="py-3 px-4 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => openEditProductModal(product)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-colors cursor-pointer"
                                      title="Edit product"
                                    >
                                      <Pencil className="w-3 h-3" />
                                      <span>Edit</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeletingProduct(product)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold transition-colors cursor-pointer"
                                      title="Delete product"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      <span>Delete</span>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* SUB-VIEW 2: Category Management (Add / Edit) */}
              {catalogSubView === 'categories' && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {catalogCategories.map((cat) => (
                    <div
                      key={cat.id}
                      id={`admin-category-card-${cat.id}`}
                      className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-3 hover:border-emerald-300 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={cat.image}
                          alt={cat.name}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-xl object-cover border border-slate-200 flex-shrink-0 bg-slate-100"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                              {cat.name}
                            </h4>
                          </div>
                          <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                            {cat.banglaName}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                            {cat.description}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-mono text-[11px] font-bold tabular-nums">
                            {cat.itemCount} products
                          </span>
                          {cat.featuredTag && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-bold">
                              <Tag className="w-2.5 h-2.5" />
                              {cat.featuredTag}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => openEditCategoryModal(cat)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB PANEL 2: Full Customers & Users (গ্রাহক তালিকা) */}
          {activeTab === 'customers' && (
            <div id="panel-customers-users" role="tabpanel" className="p-5 space-y-4">
              {/* Customer Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Registered &amp; Ordering Customers ({realCustomers.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Click any customer row to inspect their complete order history.
                  </p>
                </div>

                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-customers-search-input"
                    type="text"
                    value={customerSearchQuery}
                    onChange={(e) => setCustomerSearchQuery(e.target.value)}
                    placeholder="Search customer by name or mobile..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600"
                  />
                  {customerSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setCustomerSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label="Clear customer search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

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
              ) : filteredCustomers.length === 0 ? (
                <div className="py-10 px-4 text-center space-y-2 border border-dashed border-slate-200 rounded-xl bg-slate-50/60">
                  <p className="text-sm font-bold text-slate-800">
                    No customers match &ldquo;{customerSearchQuery}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => setCustomerSearchQuery('')}
                    className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                        <th className="py-3 px-4">Customer Name</th>
                        <th className="py-3 px-4">Mobile</th>
                        <th className="py-3 px-4">Address</th>
                        <th className="py-3 px-4 text-right">Total Orders</th>
                        <th className="py-3 px-4 text-right">Total Spent</th>
                        <th className="py-3 px-4">Last Order Date</th>
                        <th className="py-3 px-4 text-right">History</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredCustomers.map((customer) => (
                        <tr
                          key={customer.id}
                          onClick={() => setSelectedCustomerId(customer.id)}
                          className="hover:bg-emerald-50/40 cursor-pointer transition-colors"
                        >
                          <td className="py-3 px-4">
                            <p className="font-bold text-slate-900">{customer.name}</p>
                            {customer.email && (
                              <p className="text-[11px] text-slate-500">{customer.email}</p>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono font-semibold text-slate-800 whitespace-nowrap">
                            {customer.phone}
                          </td>
                          <td className="py-3 px-4 text-slate-600 max-w-xs">
                            <p className="font-medium text-slate-800 truncate">
                              {customer.unionArea}
                            </p>
                            {customer.address && (
                              <p className="text-[11px] text-slate-500 truncate">
                                {customer.address}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                            {customer.ordersCount}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-extrabold text-emerald-800 tabular-nums whitespace-nowrap">
                            {formatBDT(customer.totalSpent)}
                          </td>
                          <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                            {customer.lastOrderAt || '—'}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCustomerId(customer.id);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-colors cursor-pointer"
                            >
                              <History className="w-3 h-3" />
                              <span>Orders</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB PANEL: Customer Reviews Moderation (Master Admin + Super Admin) */}
          {!isMasterSectionDenied && activeTab === 'reviews' && (
            <div id="panel-reviews-moderation" role="tabpanel" className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-emerald-700" />
                    <span>Customer Reviews Moderation (রিভিউ মডারেশন)</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Hide or unhide verified customer reviews. Hidden reviews are immediately excluded from storefront display and rating aggregates.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(['all', 'visible', 'hidden'] as const).map((mode) => {
                    const count =
                      mode === 'all'
                        ? adminReviews.length
                        : mode === 'visible'
                        ? adminReviews.filter((r) => !r.isHidden).length
                        : adminReviews.filter((r) => r.isHidden).length;
                    return (
                      <button
                        key={mode}
                        id={`reviews-filter-${mode}`}
                        type="button"
                        onClick={() => setReviewVisibilityFilter(mode)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer capitalize ${
                          reviewVisibilityFilter === mode
                            ? 'bg-slate-950 text-white border-slate-950'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {mode} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-reviews-search-input"
                  type="text"
                  value={reviewSearchQuery}
                  onChange={(e) => setReviewSearchQuery(e.target.value)}
                  placeholder="Search by product, customer name, POS- order ID, or review text..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:border-emerald-600"
                />
              </div>

              {reviewModerationFeedback && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                  <span>{reviewModerationFeedback}</span>
                </div>
              )}

              {reviewsError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  {reviewsError}
                </div>
              )}

              {isLoadingReviews ? (
                <div className="py-12 text-center text-xs font-semibold text-slate-500">
                  Loading customer reviews from Firestore...
                </div>
              ) : (() => {
                  const productTitleById = new Map(
                    catalogProducts.map((p) => [p.id, p.title])
                  );
                  const q = reviewSearchQuery.trim().toLowerCase();
                  const filteredReviews = adminReviews.filter((r) => {
                    if (reviewVisibilityFilter === 'visible' && r.isHidden) return false;
                    if (reviewVisibilityFilter === 'hidden' && !r.isHidden) return false;
                    if (!q) return true;
                    const resolvedTitle = (
                      productTitleById.get(r.productId) || r.productId
                    ).toLowerCase();
                    return (
                      resolvedTitle.includes(q) ||
                      r.productId.toLowerCase().includes(q) ||
                      r.customerName.toLowerCase().includes(q) ||
                      r.orderId.toLowerCase().includes(q) ||
                      r.text.toLowerCase().includes(q)
                    );
                  });

                  if (filteredReviews.length === 0) {
                    return (
                      <div
                        id="admin-reviews-empty-state"
                        className="py-12 px-4 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 space-y-1.5"
                      >
                        <MessageSquare className="w-9 h-9 text-slate-300 mx-auto" />
                        <p className="text-sm font-bold text-slate-800">
                          {adminReviews.length === 0
                            ? 'No customer reviews submitted yet'
                            : 'No reviews match your current filter'}
                        </p>
                        <p className="text-xs text-slate-500">
                          Verified buyers can publish reviews from any product detail page after placing an order.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {filteredReviews.map((review) => {
                        const isBusy = togglingReviewId === review.reviewId;
                        const resolvedProductTitle =
                          productTitleById.get(review.productId) || review.productId;
                        return (
                          <div
                            key={review.reviewId}
                            id={`admin-review-row-${review.reviewId}`}
                            className={`p-4 rounded-2xl border flex flex-col md:flex-row md:items-start justify-between gap-4 ${
                              review.isHidden
                                ? 'bg-rose-50/40 border-rose-200'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-extrabold text-slate-900">
                                  {resolvedProductTitle}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                                    review.isHidden
                                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  }`}
                                >
                                  {review.isHidden ? 'Hidden' : 'Visible'}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-mono font-bold">
                                  {review.orderId}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                                <span className="font-bold text-slate-800">{review.customerName}</span>
                                <span className="inline-flex items-center gap-0.5 text-amber-500">
                                  {[1, 2, 3, 4, 5].map((n) => (
                                    <Star
                                      key={n}
                                      className={`w-3 h-3 ${
                                        n <= review.rating
                                          ? 'fill-amber-400 text-amber-500'
                                          : 'text-slate-300'
                                      }`}
                                    />
                                  ))}
                                </span>
                                <span className="font-bold text-slate-700">{review.rating}/5</span>
                                <span className="text-slate-400">•</span>
                                <span>
                                  {review.createdAt
                                    ? new Date(review.createdAt).toLocaleString('en-GB')
                                    : '—'}
                                </span>
                              </div>

                              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                                {review.text}
                              </p>

                              {review.isHidden && review.moderatedByEmail && (
                                <p className="text-[10px] text-rose-700 font-semibold">
                                  Hidden by {review.moderatedByEmail}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                id={`admin-toggle-review-${review.reviewId}`}
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleToggleReviewVisibility(review)}
                                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer disabled:opacity-60 ${
                                  review.isHidden
                                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white border-emerald-700'
                                    : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
                                }`}
                              >
                                {review.isHidden ? (
                                  <>
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>{isBusy ? 'Updating...' : 'Unhide Review'}</span>
                                  </>
                                ) : (
                                  <>
                                    <EyeOff className="w-3.5 h-3.5" />
                                    <span>{isBusy ? 'Updating...' : 'Hide Review'}</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
            </div>
          )}

          {/* TAB PANEL 4 (MASTER ONLY): Shop Settings */}
          {!isMasterSectionDenied && isMaster && activeTab === 'settings' && (
            <div id="panel-shop-settings" role="tabpanel" className="p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Settings className="w-4 h-4 text-amber-600" />
                    <span>Master Shop Settings (শপ সেটিংস)</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Protected Master Admin configuration stored in Cloud Firestore (/shop_settings/store_config).
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold whitespace-nowrap self-start sm:self-auto">
                  <Crown className="w-3.5 h-3.5" />
                  <span>Master Admin Exclusive</span>
                </span>
              </div>

              {settingsFeedback && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                  <span>{settingsFeedback}</span>
                </div>
              )}

              {settingsError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                  <span>{settingsError}</span>
                </div>
              )}

              {isLoadingSettings ? (
                <div className="py-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
                  <span>Loading Master Shop Settings...</span>
                </div>
              ) : (
                <form onSubmit={handleSaveShopSettings} className="space-y-4 max-w-3xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="master-setting-store-name"
                        className="block text-xs font-bold text-slate-700 mb-1"
                      >
                        Store Name
                      </label>
                      <input
                        id="master-setting-store-name"
                        type="text"
                        required
                        value={shopSettings.storeName}
                        onChange={(e) =>
                          setShopSettings((prev) => ({ ...prev, storeName: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="master-setting-support-email"
                        className="block text-xs font-bold text-slate-700 mb-1"
                      >
                        Support Email
                      </label>
                      <input
                        id="master-setting-support-email"
                        type="email"
                        required
                        value={shopSettings.supportEmail}
                        onChange={(e) =>
                          setShopSettings((prev) => ({ ...prev, supportEmail: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="master-setting-hotline"
                        className="block text-xs font-bold text-slate-700 mb-1"
                      >
                        Hotline / WhatsApp Number
                      </label>
                      <input
                        id="master-setting-hotline"
                        type="text"
                        required
                        value={shopSettings.hotlinePhone}
                        onChange={(e) =>
                          setShopSettings((prev) => ({ ...prev, hotlinePhone: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="master-setting-paikgacha-fee"
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          Paikgacha Fee (৳)
                        </label>
                        <input
                          id="master-setting-paikgacha-fee"
                          type="number"
                          min={0}
                          required
                          value={shopSettings.paikgachaDeliveryFee}
                          onChange={(e) =>
                            setShopSettings((prev) => ({
                              ...prev,
                              paikgachaDeliveryFee: Number(e.target.value) || 0,
                            }))
                          }
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="master-setting-regional-fee"
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          Khulna Div. Fee (৳)
                        </label>
                        <input
                          id="master-setting-regional-fee"
                          type="number"
                          min={0}
                          required
                          value={shopSettings.regionalDeliveryFee}
                          onChange={(e) =>
                            setShopSettings((prev) => ({
                              ...prev,
                              regionalDeliveryFee: Number(e.target.value) || 0,
                            }))
                          }
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="master-setting-announcement"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Internal Operations Note / Storefront Notice
                    </label>
                    <textarea
                      id="master-setting-announcement"
                      rows={2}
                      value={shopSettings.announcementNote}
                      onChange={(e) =>
                        setShopSettings((prev) => ({ ...prev, announcementNote: e.target.value }))
                      }
                      placeholder="Optional notice for store operations..."
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500 resize-none"
                    />
                  </div>

                  <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shopSettings.codEnabled}
                      onChange={(e) =>
                        setShopSettings((prev) => ({ ...prev, codEnabled: e.target.checked }))
                      }
                      className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Cash on Delivery (COD) Enabled across Delivery Zones</span>
                  </label>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                    <p className="text-[11px] text-slate-500">
                      {shopSettings.updatedAt
                        ? `Last updated by ${shopSettings.updatedBy || MASTER_ADMIN_EMAIL}`
                        : 'Changes are protected by Master Admin Firestore security rules.'}
                    </p>
                    <button
                      id="master-save-settings-btn"
                      type="submit"
                      disabled={isSavingSettings}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{isSavingSettings ? 'Saving...' : 'Save Shop Settings'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB PANEL 5 (MASTER ONLY): Admin Management & Access Audit */}
          {!isMasterSectionDenied && isMaster && activeTab === 'admins' && (
            <div id="panel-admin-management" role="tabpanel" className="p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-amber-600" />
                    <span>Admin Management &amp; Role Access Policy</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Two-tier verified Google Sign-In allowlist enforced in both UI and Firestore Rules.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold whitespace-nowrap self-start sm:self-auto">
                  <Crown className="w-3.5 h-3.5" />
                  <span>Master Admin Exclusive</span>
                </span>
              </div>

              {/* Role Matrix Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                      <Crown className="w-3 h-3" />
                      <span>MASTER ADMIN</span>
                    </span>
                    <span className="text-[11px] font-bold text-amber-800">Full Access</span>
                  </div>
                  <p className="text-xs font-mono font-bold text-slate-900 break-all">
                    {MASTER_ADMIN_EMAIL}
                  </p>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Google Sign-In required. Full permissions: Admin Management, Master Shop
                    Settings, Brand Logos, Cloud &amp; Diagnostics, Orders, Products, Categories,
                    Customers, and Invoices.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider">
                      <ShieldCheck className="w-3 h-3" />
                      <span>SUPER ADMIN</span>
                    </span>
                    <span className="text-[11px] font-bold text-emerald-800">Daily Shop Work</span>
                  </div>
                  <p className="text-xs font-mono font-bold text-slate-900 break-all">
                    {SUPER_ADMIN_EMAIL}
                  </p>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Google Sign-In required. Daily shop operations: Orders, Products, Categories,
                    Customers, and Invoices. Explicitly blocked from Master Shop Settings, Admin
                    Management, and Cloud &amp; Diagnostics.
                  </p>
                </div>
              </div>

              {/* Recent Verified Admin Sessions from Firestore /admins */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Verified Admin Sign-In Audit (/admins)
                  </h4>
                  <button
                    id="refresh-admin-audit-btn"
                    type="button"
                    onClick={() => void loadMasterAdminAudit()}
                    disabled={isLoadingAdminAudit}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3 h-3 ${isLoadingAdminAudit ? 'animate-spin' : ''}`}
                    />
                    <span>Refresh Sessions</span>
                  </button>
                </div>

                {adminAuditError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                    {adminAuditError}
                  </div>
                )}

                {isLoadingAdminAudit ? (
                  <div className="py-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
                    <span>Loading verified administrator sessions...</span>
                  </div>
                ) : adminAuditRecords.length === 0 ? (
                  <div className="py-8 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-500">
                    No administrator session logs recorded yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="py-2.5 px-4">Administrator</th>
                          <th className="py-2.5 px-4">Email</th>
                          <th className="py-2.5 px-4">Category</th>
                          <th className="py-2.5 px-4">Last Verified Login</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {adminAuditRecords.map((rec) => {
                          const isRecMaster =
                            rec.email.toLowerCase() === MASTER_ADMIN_EMAIL;
                          return (
                            <tr key={rec.uid} className="hover:bg-slate-50/70">
                              <td className="py-2.5 px-4 font-bold text-slate-900">
                                {rec.displayName}
                              </td>
                              <td className="py-2.5 px-4 font-mono text-slate-700">
                                {rec.email}
                              </td>
                              <td className="py-2.5 px-4">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                    isRecMaster
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-100 text-emerald-800'
                                  }`}
                                >
                                  {isRecMaster ? 'MASTER ADMIN' : 'SUPER ADMIN'}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 text-slate-500 font-mono text-[11px]">
                                {rec.lastLoginAt
                                  ? new Date(rec.lastLoginAt).toLocaleString()
                                  : 'Active'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB PANEL 6 (MASTER ONLY): Cloud & Diagnostics (Supabase, Cloudinary, EmailJS & Firebase) */}
          {!isMasterSectionDenied && isMaster && activeTab === 'diagnostics' && (
            <div id="panel-cloud-diagnostics" role="tabpanel" className="p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-700" />
                    <span>Cloud &amp; Integrations Diagnostics</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {diagnosticsReport
                      ? `Last live probe completed at ${diagnosticsReport.checkedAt} · Zero secret keys exposed`
                      : 'Running live connectivity verification against Supabase, Cloudinary, EmailJS, and Cloud Firestore...'}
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
                  {/* Primary Integration Cards: Supabase, Cloudinary, EmailJS */}
                  <div
                    id="diagnostics-core-integrations"
                    className="grid grid-cols-1 md:grid-cols-3 gap-4"
                  >
                    {/* Supabase Card */}
                    <div
                      id="diag-card-supabase"
                      className={`p-4 rounded-xl border space-y-2.5 ${
                        diagnosticsReport.supabase.connected
                          ? 'bg-emerald-50/50 border-emerald-200'
                          : 'bg-rose-50/50 border-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Database className="w-4 h-4 text-emerald-700" />
                          <span className="text-xs font-extrabold text-slate-900">
                            Supabase (public.products)
                          </span>
                        </div>
                        <span
                          className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md ${
                            diagnosticsReport.supabase.connected
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {diagnosticsReport.supabase.connected ? 'Connected' : 'Not Connected'}
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between pt-1">
                        <span className="text-xs text-slate-600">Supabase Product Count</span>
                        <span
                          id="diag-supabase-product-count"
                          className="text-2xl font-black font-mono tabular-nums text-slate-900"
                        >
                          {diagnosticsReport.supabase.productCount}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-600 space-y-0.5 border-t border-slate-200/70 pt-2">
                        <p>
                          Sync Mode:{' '}
                          <strong className="text-slate-800">
                            {realtimeSyncMode === 'realtime'
                              ? 'Supabase Realtime Active'
                              : realtimeSyncMode === 'polling'
                              ? 'Auto-Polling Fallback'
                              : realtimeSyncMode === 'offline'
                              ? 'Offline'
                              : 'Connecting...'}
                          </strong>
                        </p>
                        <p>
                          Latency:{' '}
                          <strong className="font-mono text-slate-800">
                            {diagnosticsReport.supabase.latencyMs} ms
                          </strong>{' '}
                          · Keys Hidden
                        </p>
                      </div>
                    </div>

                    {/* Cloudinary Card */}
                    <div
                      id="diag-card-cloudinary"
                      className={`p-4 rounded-xl border space-y-2.5 ${
                        diagnosticsReport.cloudinary.connected
                          ? 'bg-emerald-50/50 border-emerald-200'
                          : 'bg-rose-50/50 border-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <ImageIcon className="w-4 h-4 text-emerald-700" />
                          <span className="text-xs font-extrabold text-slate-900">Cloudinary</span>
                        </div>
                        <span
                          className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md ${
                            diagnosticsReport.cloudinary.connected
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {diagnosticsReport.cloudinary.connected ? 'Connected' : 'Not Connected'}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-700 space-y-1 pt-1">
                        <p>
                          Cloud:{' '}
                          <strong className="font-mono text-slate-900">
                            {diagnosticsReport.cloudinary.cloudName}
                          </strong>
                        </p>
                        <p>
                          Preset:{' '}
                          <strong className="font-mono text-slate-900">
                            {diagnosticsReport.cloudinary.uploadPreset}
                          </strong>{' '}
                          (unsigned)
                        </p>
                        <p>
                          Folder:{' '}
                          <strong className="font-mono text-slate-900">
                            {diagnosticsReport.cloudinary.folder}
                          </strong>
                        </p>
                      </div>

                      <div className="text-[11px] text-slate-600 border-t border-slate-200/70 pt-2">
                        Latency:{' '}
                        <strong className="font-mono text-slate-800">
                          {diagnosticsReport.cloudinary.latencyMs} ms
                        </strong>{' '}
                        · No Secret Keys Stored
                      </div>
                    </div>

                    {/* EmailJS Card */}
                    <div
                      id="diag-card-emailjs"
                      className={`p-4 rounded-xl border space-y-2.5 ${
                        !diagnosticsReport.emailjs.connected
                          ? 'bg-rose-50/50 border-rose-200'
                          : diagnosticsReport.emailjs.lastSendError
                            ? 'bg-amber-50/60 border-amber-200'
                            : 'bg-emerald-50/50 border-emerald-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Cloud className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                          <span className="text-xs font-extrabold text-slate-900">EmailJS</span>
                        </div>
                        <span
                          className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md ${
                            !diagnosticsReport.emailjs.connected
                              ? 'bg-rose-100 text-rose-800'
                              : diagnosticsReport.emailjs.lastSendError
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {!diagnosticsReport.emailjs.connected
                            ? 'Not Connected'
                            : diagnosticsReport.emailjs.lastSendError
                              ? 'Send Error Logged'
                              : 'Connected'}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-700 space-y-1 pt-1 break-words">
                        <p>
                          Service:{' '}
                          <strong className="font-mono text-slate-900 break-all">
                            {diagnosticsReport.emailjs.serviceId}
                          </strong>
                        </p>
                        <p>
                          OTP Template:{' '}
                          <strong className="font-mono text-slate-900 break-all">
                            {diagnosticsReport.emailjs.otpTemplateId}
                          </strong>
                        </p>
                        <p>
                          Order Template:{' '}
                          <strong className="font-mono text-slate-900 break-all">
                            {diagnosticsReport.emailjs.orderTemplateId}
                          </strong>
                        </p>
                        <p>
                          Public Key:{' '}
                          <strong className="font-mono text-slate-900 break-all">
                            {diagnosticsReport.emailjs.maskedPublicKey}
                          </strong>
                        </p>
                        <p>
                          API Probe:{' '}
                          <strong className="font-mono text-slate-900">
                            {diagnosticsReport.emailjs.probeStatus !== null
                              ? `HTTP ${diagnosticsReport.emailjs.probeStatus}`
                              : 'Unreachable'}
                          </strong>{' '}
                          <span className="text-slate-500">
                            ({diagnosticsReport.emailjs.probeText})
                          </span>
                        </p>
                        <p>
                          OTP Validity:{' '}
                          <strong className="text-slate-900">
                            {diagnosticsReport.emailjs.otpValidMinutes} minutes
                          </strong>
                        </p>
                      </div>

                      {diagnosticsReport.emailjs.lastSendError && (
                        <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-800 space-y-0.5 break-words">
                          <p className="font-extrabold">
                            Last {diagnosticsReport.emailjs.lastSendError.operation === 'otp' ? 'OTP' : 'Order'} Send Error:{' '}
                            <span className="font-mono">
                              HTTP {diagnosticsReport.emailjs.lastSendError.status ?? 'ERR'}
                            </span>
                          </p>
                          <p className="leading-snug break-words">
                            {diagnosticsReport.emailjs.lastSendError.text}
                          </p>
                        </div>
                      )}

                      <div className="text-[11px] text-slate-600 border-t border-slate-200/70 pt-2">
                        Latency:{' '}
                        <strong className="font-mono text-slate-800">
                          {diagnosticsReport.emailjs.latencyMs} ms
                        </strong>{' '}
                        · Keys Protected
                      </div>
                    </div>
                  </div>

                  {/* Secondary Store Counters */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block">Storefront Catalog</span>
                      <span className="text-lg font-black font-mono tabular-nums text-slate-900">
                        {catalogProducts.length}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block">Cloud Firestore Orders</span>
                      <span className="text-lg font-black font-mono tabular-nums text-slate-900">
                        {diagnosticsReport.cloudOrderCount}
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
                              ? 'Not Connected'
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
                      Firestore Database ID:{' '}
                      <strong className="font-mono text-slate-700">
                        {diagnosticsReport.databaseId}
                      </strong>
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
      {isMaster && (
        <AdminBrandLogosModal
          isOpen={isBrandLogosOpen}
          onClose={() => setIsBrandLogosOpen(false)}
        />
      )}

      <AdminProductFormModal
        isOpen={isProductModalOpen}
        firebaseUser={firebaseUser}
        categories={catalogCategories}
        editingProduct={editingProduct}
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSaved={(savedProduct) => {
          onProductSaved(savedProduct);
          setCatalogFeedback(
            editingProduct
              ? `Updated "${savedProduct.title}" — changes are now live on the storefront.`
              : `Added "${savedProduct.title}" — now live on the storefront.`
          );
        }}
      />

      <AdminCategoryFormModal
        isOpen={isCategoryModalOpen}
        firebaseUser={firebaseUser}
        editingCategory={editingCategory}
        onClose={() => {
          setIsCategoryModalOpen(false);
          setEditingCategory(null);
        }}
        onSaved={(savedCategory) => {
          onCategorySaved(savedCategory);
          setCatalogFeedback(
            editingCategory
              ? `Updated category "${savedCategory.name}" — changes are live on the storefront.`
              : `Added category "${savedCategory.name}" — now available across the storefront.`
          );
        }}
      />

      <AdminDeleteConfirmModal
        product={deletingProduct}
        firebaseUser={firebaseUser}
        onClose={() => setDeletingProduct(null)}
        onDeleted={(deletedId) => {
          const title = deletingProduct?.title || deletedId;
          onProductDeleted(deletedId);
          setCatalogFeedback(`Deleted "${title}" from the live catalog.`);
        }}
      />

      <AdminCustomerHistoryModal
        customer={selectedCustomer}
        onClose={() => setSelectedCustomerId(null)}
        onSelectOrder={(order) => {
          setSelectedCustomerId(null);
          handleOpenOrderPreview(order);
        }}
      />

      <AdminOrderPreviewModal
        order={selectedOrder}
        isUpdatingStatus={isUpdatingStatus}
        statusFeedback={statusFeedback}
        statusError={statusError}
        onClose={() => setSelectedOrderId(null)}
        onChangeStatus={handleChangeOrderStatus}
        onOpenInvoicePreview={(order) => setInvoiceOrder(order)}
      />

      {/* Invoice Modal stacks cleanly above Order Preview */}
      <InvoiceModal
        isOpen={Boolean(invoiceOrder)}
        onClose={() => setInvoiceOrder(null)}
        order={invoiceOrder}
      />
    </div>
  );
};

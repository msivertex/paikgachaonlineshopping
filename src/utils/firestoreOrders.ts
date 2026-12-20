import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  ALLOWED_ADMIN_EMAILS,
  auth,
  db,
  handleFirestoreError,
  isAuthorizedAdminUser,
  isMasterAdmin,
  OperationType,
} from '../firebase';
import { OrderDetails, Product } from '../types';
import {
  checkSupabaseProductsHealth,
  type RealtimeSyncMode,
} from './supabaseProducts';
import {
  checkCloudinaryHealth,
  type CloudinaryHealthStatus,
} from './cloudinaryUpload';
import {
  checkEmailJsHealth,
  type EmailJsHealthStatus,
} from './emailjsService';
import {
  resolveProductImageUrl,
  sanitizeImageUrlForStorage,
} from './productImages';

export interface CloudDiagnosticCheck {
  id: string;
  label: string;
  status: 'connected' | 'not_configured' | 'warning' | 'error';
  detail: string;
  latencyMs?: number;
}

export interface SupabaseDiagnosticSummary {
  connected: boolean;
  productCount: number;
  latencyMs: number;
  realtimeMode: RealtimeSyncMode;
  detail: string;
}

export interface CloudDiagnosticsReport {
  checkedAt: string;
  projectId: string;
  databaseId: string;
  checks: CloudDiagnosticCheck[];
  supabase: SupabaseDiagnosticSummary;
  cloudinary: CloudinaryHealthStatus;
  emailjs: EmailJsHealthStatus;
  cloudOrderCount: number;
  cloudProductOverrideCount: number;
  localOrderCount: number;
  localCartCount: number;
}

export async function recordAdminLogin(user: User): Promise<void> {
  if (!isAuthorizedAdminUser(user) || !user.email) return;

  const path = `admins/${user.uid}`;
  try {
    const adminRef = doc(db, 'admins', user.uid);
    const existing = await getDoc(adminRef);
    const displayName = (user.displayName || user.email.split('@')[0] || 'Admin').slice(0, 120);

    if (existing.exists()) {
      await updateDoc(adminRef, {
        displayName,
        lastLoginAt: serverTimestamp(),
      });
    } else {
      await setDoc(adminRef, {
        email: user.email.toLowerCase(),
        displayName,
        role: 'admin',
        lastLoginAt: serverTimestamp(),
      });
    }
  } catch (error) {
    // Log structured error without blocking dashboard entry on audit timestamp failure
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch {
      // handled via structured error log
    }
  }
}

export function generatePosOrderId(): string {
  const randomSix = Math.floor(100000 + Math.random() * 900000);
  return `POS-${randomSix}`;
}

export function ensurePosOrderId(rawOrderId: string): string {
  const trimmed = rawOrderId.trim();
  if (/^POS-[A-Za-z0-9_-]+$/.test(trimmed)) {
    return trimmed;
  }
  const cleaned = trimmed.replace(/^POS-/i, '').replace(/[^A-Za-z0-9_-]/g, '');
  return cleaned ? `POS-${cleaned}` : generatePosOrderId();
}

export async function syncOrderToFirestore(order: OrderDetails): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    // Guest shoppers keep local browser persistence without requiring login
    return;
  }

  const posOrderId = ensurePosOrderId(order.orderId);
  const path = `orders/${posOrderId}`;
  try {
    const orderRef = doc(db, 'orders', posOrderId);
    const payload: Record<string, unknown> = {
      orderId: posOrderId,
      createdByUid: currentUser.uid,
      customerName: order.customerName.slice(0, 120),
      phone: order.phone.slice(0, 40),
      unionArea: order.unionArea.slice(0, 160),
      address: order.address.slice(0, 500),
      paymentMethod: order.paymentMethod,
      items: order.items.slice(0, 50).map((item) => ({
        productId: item.product.id,
        title: item.product.title,
        category: item.product.category,
        image: sanitizeImageUrlForStorage(item.product.image, item.product),
        unit: item.product.unit,
        quantity: item.quantity,
        selectedOption: item.selectedOption || item.product.weightOrSizeOptions?.[0] || '',
        unitPrice: item.unitPrice ?? item.product.price,
      })),
      subtotal: Number(order.subtotal) || 0,
      deliveryFee: Number(order.deliveryFee) || 0,
      discount: Number(order.discount) || 0,
      total: Number(order.total) || 0,
      status: order.status === 'Pending' || order.status === 'Confirmed' ? order.status : 'Pending',
      createdAtIso: order.createdAtIso || new Date().toISOString(),
      createdAtDisplay: order.createdAt.slice(0, 80),
      createdAt: serverTimestamp(),
    };

    if (order.email) {
      payload.email = order.email.slice(0, 160);
    }
    if (order.courierService) {
      payload.courierService = order.courierService.slice(0, 160);
    }
    if (order.deliveryNote) {
      payload.deliveryNote = order.deliveryNote.slice(0, 300);
    }

    await setDoc(orderRef, payload);
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, path);
    } catch {
      // Do not break storefront checkout confirmation if cloud sync fails
    }
  }
}

function mapFirestoreDocToOrderDetails(
  docId: string,
  data: Record<string, unknown>,
  productById: Map<string, Product>
): OrderDetails {
  const rawItems = Array.isArray(data.items) ? data.items : [];
  const mappedItems = rawItems.map((raw: Record<string, unknown>) => {
    const matchedProduct =
      typeof raw.productId === 'string' ? productById.get(raw.productId) : undefined;
    return {
      product: matchedProduct || {
        id: String(raw.productId || 'unknown'),
        title: String(raw.title || 'Product'),
        banglaTitle: String(raw.title || 'Product'),
        category: 'sundarbans-honey' as const,
        categoryName: String(raw.category || 'Catalog'),
        price: Number(raw.unitPrice) || 0,
        rating: 5,
        reviewsCount: 0,
        image: resolveProductImageUrl(typeof raw.image === 'string' ? raw.image : '', {
          id: String(raw.productId || ''),
          title: String(raw.title || ''),
          category: String(raw.category || ''),
        }),
        unit: String(raw.unit || 'Standard'),
        inStock: true,
        stockCount: 0,
        description: '',
        features: [],
        origin: 'Paikgacha, Khulna',
        shelfLife: '',
        packaging: '',
        shippingSpecs: '',
      },
      quantity: Number(raw.quantity) || 1,
      selectedOption: typeof raw.selectedOption === 'string' ? raw.selectedOption : undefined,
      unitPrice: Number(raw.unitPrice) || matchedProduct?.price || 0,
    };
  });

  const ownerUid = typeof data.createdByUid === 'string' && data.createdByUid.trim()
    ? data.createdByUid.trim()
    : undefined;

  let updatedAtDisplay: string | undefined;
  let updatedAtIso: string | undefined;
  const rawUpdatedAt = data.updatedAt as
    | { toDate?: () => Date; seconds?: number }
    | string
    | undefined;
  if (rawUpdatedAt) {
    let parsedDate: Date | null = null;
    if (typeof rawUpdatedAt === 'string') {
      const d = new Date(rawUpdatedAt);
      if (!Number.isNaN(d.getTime())) parsedDate = d;
    } else if (typeof rawUpdatedAt.toDate === 'function') {
      parsedDate = rawUpdatedAt.toDate();
    } else if (typeof rawUpdatedAt.seconds === 'number') {
      parsedDate = new Date(rawUpdatedAt.seconds * 1000);
    }
    if (parsedDate) {
      updatedAtIso = parsedDate.toISOString();
      updatedAtDisplay = parsedDate.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  }

  return {
    orderId: String(data.orderId || docId),
    customerName: String(data.customerName || ''),
    phone: String(data.phone || ''),
    email: typeof data.email === 'string' ? data.email : undefined,
    unionArea: String(data.unionArea || ''),
    address: String(data.address || ''),
    paymentMethod:
      data.paymentMethod === 'bkash' ||
      data.paymentMethod === 'nagad' ||
      data.paymentMethod === 'rocket'
        ? data.paymentMethod
        : 'cod',
    courierService:
      typeof data.courierService === 'string' ? data.courierService : undefined,
    deliveryNote: typeof data.deliveryNote === 'string' ? data.deliveryNote : undefined,
    items: mappedItems,
    subtotal: Number(data.subtotal) || 0,
    deliveryFee: Number(data.deliveryFee) || 0,
    discount: Number(data.discount) || 0,
    total: Number(data.total) || 0,
    status:
      data.status === 'Pending' ||
      data.status === 'Confirmed' ||
      data.status === 'Packed' ||
      data.status === 'Shipped' ||
      data.status === 'Out for Delivery' ||
      data.status === 'Delivered' ||
      data.status === 'Cancelled' ||
      data.status === 'Returned' ||
      data.status === 'Dispatched'
        ? data.status
        : 'Pending',
    createdAt: String(data.createdAtDisplay || data.createdAtIso || ''),
    createdAtIso: typeof data.createdAtIso === 'string' ? data.createdAtIso : undefined,
    updatedAt: updatedAtDisplay,
    updatedAtIso,
    customerUid: ownerUid,
    customerAccountKey: ownerUid ? `uid:${ownerUid}` : undefined,
  };
}

export async function fetchAdminOrders(
  user: User,
  catalogProducts: Product[]
): Promise<OrderDetails[]> {
  if (!isAuthorizedAdminUser(user)) {
    return [];
  }

  const path = 'orders';
  try {
    const ordersQuery = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snapshot = await getDocs(ordersQuery);
    const productById = new Map(catalogProducts.map((p) => [p.id, p]));

    return snapshot.docs.map((docSnap) =>
      mapFirestoreDocToOrderDetails(docSnap.id, docSnap.data() as Record<string, unknown>, productById)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Real-time Firestore listener scoped strictly to the signed-in customer's own UID.
 * Admin status changes in Firestore propagate immediately to the customer's My Orders UI.
 */
export function subscribeToCustomerOrders(
  firebaseUser: User,
  getCatalogProducts: () => Product[],
  onOrders: (orders: OrderDetails[]) => void,
  onSyncState?: (state: 'live' | 'error') => void
): () => void {
  if (!firebaseUser?.uid) {
    onOrders([]);
    return () => {};
  }

  const customerUid = firebaseUser.uid;
  const customerOrdersQuery = query(
    collection(db, 'orders'),
    where('createdByUid', '==', customerUid),
    limit(50)
  );

  return onSnapshot(
    customerOrdersQuery,
    (snapshot) => {
      const productById = new Map(getCatalogProducts().map((p) => [p.id, p]));
      const mapped = snapshot.docs
        .map((docSnap) =>
          mapFirestoreDocToOrderDetails(
            docSnap.id,
            docSnap.data() as Record<string, unknown>,
            productById
          )
        )
        .filter((order) => order.customerUid === customerUid)
        .sort((a, b) => {
          const timeA = a.createdAtIso ? Date.parse(a.createdAtIso) : 0;
          const timeB = b.createdAtIso ? Date.parse(b.createdAtIso) : 0;
          return timeB - timeA;
        });

      onOrders(mapped);
      onSyncState?.('live');
    },
    (error) => {
      onSyncState?.('error');
      try {
        handleFirestoreError(error, OperationType.LIST, `orders?createdByUid=${customerUid}`);
      } catch {
        // Logged via structured Firestore error handler; keep UI responsive
      }
    }
  );
}

export async function updateAdminOrderStatus(
  user: User,
  order: OrderDetails,
  nextStatus: OrderDetails['status']
): Promise<'cloud_updated' | 'local_only'> {
  if (!isAuthorizedAdminUser(user)) {
    throw new Error('Unauthorized administrator action.');
  }

  const path = `orders/${order.orderId}`;
  try {
    const orderRef = doc(db, 'orders', order.orderId);
    const existing = await getDoc(orderRef);
    if (existing.exists()) {
      await updateDoc(orderRef, {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      return 'cloud_updated';
    }
    return 'local_only';
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchInventoryWithOverrides(
  catalogProducts: Product[]
): Promise<Product[]> {
  const path = 'products';
  try {
    const productsQuery = query(collection(db, 'products'), limit(100));
    const snapshot = await getDocs(productsQuery);
    if (snapshot.empty) {
      return catalogProducts;
    }

    const overrides = new Map<
      string,
      { stockCount?: number; inStock?: boolean; price?: number }
    >();
    snapshot.docs.forEach((docSnap) => {
      const data = docSnap.data();
      overrides.set(docSnap.id, {
        stockCount: typeof data.stockCount === 'number' ? data.stockCount : undefined,
        inStock: typeof data.inStock === 'boolean' ? data.inStock : undefined,
        price: typeof data.price === 'number' ? data.price : undefined,
      });
    });

    return catalogProducts.map((product) => {
      const override = overrides.get(product.id);
      if (!override) return product;
      return {
        ...product,
        stockCount: override.stockCount ?? product.stockCount,
        inStock: override.inStock ?? product.inStock,
        price: override.price ?? product.price,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAdminProductInventory(
  user: User,
  input: {
    productId: string;
    title: string;
    price: number;
    stockCount: number;
  }
): Promise<void> {
  if (!isAuthorizedAdminUser(user)) {
    throw new Error('Unauthorized administrator action.');
  }

  const sanitizedId = input.productId
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 128);

  if (!sanitizedId || !/^[A-Za-z0-9_-]+$/.test(sanitizedId)) {
    throw new Error('Product ID must use letters, numbers, hyphens, or underscores.');
  }

  const sanitizedTitle = input.title.trim().slice(0, 200);
  if (!sanitizedTitle) {
    throw new Error('Product title is required.');
  }

  const safePrice = Math.min(1000000, Math.max(0, Number(input.price) || 0));
  const safeStock = Math.min(100000, Math.max(0, Math.floor(Number(input.stockCount) || 0)));

  const path = `products/${sanitizedId}`;
  try {
    await setDoc(doc(db, 'products', sanitizedId), {
      productId: sanitizedId,
      title: sanitizedTitle,
      price: safePrice,
      stockCount: safeStock,
      inStock: safeStock > 0,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function runLiveCloudDiagnostics(
  user: User,
  realtimeMode: RealtimeSyncMode = 'connecting'
): Promise<CloudDiagnosticsReport> {
  if (!isMasterAdmin(user)) {
    throw new Error('Access denied: Cloud & Diagnostics is restricted to Master Admin only.');
  }

  const checks: CloudDiagnosticCheck[] = [];
  let cloudOrderCount = 0;
  let cloudProductOverrideCount = 0;

  // 1. Firebase Auth Verification
  const isAllowed = isMasterAdmin(user);
  checks.push({
    id: 'firebase-auth',
    label: 'Firebase Authentication (Google OAuth — Master Admin)',
    status: isAllowed ? 'connected' : 'error',
    detail: isAllowed
      ? `Verified Google Master Admin session (${user.email}) — Two-tier allowlist active (${ALLOWED_ADMIN_EMAILS.length} approved admin accounts)`
      : 'Session is not verified as Master Admin.',
  });

  // 2. Firestore Live Server Reachability + Orders Collection Read
  const ordersStart = performance.now();
  try {
    const ordersSnap = await getDocs(query(collection(db, 'orders'), limit(100)));
    const latencyMs = Math.round(performance.now() - ordersStart);
    cloudOrderCount = ordersSnap.size;
    checks.push({
      id: 'firestore-orders',
      label: 'Firebase Cloud Firestore — Orders Collection',
      status: 'connected',
      latencyMs,
      detail: `Live read succeeded from database "${firebaseConfig.firestoreDatabaseId}" (${cloudOrderCount} cloud order document${cloudOrderCount === 1 ? '' : 's'})`,
    });
  } catch (err) {
    const latencyMs = Math.round(performance.now() - ordersStart);
    checks.push({
      id: 'firestore-orders',
      label: 'Firebase Cloud Firestore — Orders Collection',
      status: 'error',
      latencyMs,
      detail: err instanceof Error ? err.message : 'Unable to query Firestore orders collection.',
    });
  }

  // 3. Firestore Products Inventory Read & Server Roundtrip
  const productsStart = performance.now();
  try {
    const productsSnap = await getDocs(query(collection(db, 'products'), limit(100)));
    const latencyMs = Math.round(performance.now() - productsStart);
    cloudProductOverrideCount = productsSnap.size;
    checks.push({
      id: 'firestore-products',
      label: 'Firebase Cloud Firestore — Inventory Overrides',
      status: 'connected',
      latencyMs,
      detail: `Live read succeeded (${cloudProductOverrideCount} cloud inventory record${cloudProductOverrideCount === 1 ? '' : 's'} active alongside 75 catalog items)`,
    });
  } catch (err) {
    const latencyMs = Math.round(performance.now() - productsStart);
    checks.push({
      id: 'firestore-products',
      label: 'Firebase Cloud Firestore — Inventory Overrides',
      status: 'error',
      latencyMs,
      detail: err instanceof Error ? err.message : 'Unable to query Firestore products collection.',
    });
  }

  // 4. Direct Server Ping (confirms live network connection rather than offline cache)
  const pingStart = performance.now();
  try {
    await getDocFromServer(doc(db, 'admins', user.uid));
    const latencyMs = Math.round(performance.now() - pingStart);
    checks.push({
      id: 'firestore-server-ping',
      label: 'Cloud Server Roundtrip (Online Verification)',
      status: 'connected',
      latencyMs,
      detail: `Direct server response confirmed for admin record admins/${user.uid}`,
    });
  } catch (err) {
    const latencyMs = Math.round(performance.now() - pingStart);
    const msg = err instanceof Error ? err.message : String(err);
    const isOffline = msg.toLowerCase().includes('offline');
    checks.push({
      id: 'firestore-server-ping',
      label: 'Cloud Server Roundtrip (Online Verification)',
      status: isOffline ? 'error' : 'warning',
      latencyMs,
      detail: isOffline
        ? 'Firestore client reported offline mode — check network or Firebase config.'
        : `Server reachable (${msg})`,
    });
  }

  // 5. Core Website Integrations: Supabase, Cloudinary & EmailJS (checked live in parallel, zero secret keys exposed)
  const [supabaseHealth, cloudinaryHealth, emailjsHealth] = await Promise.all([
    checkSupabaseProductsHealth(),
    checkCloudinaryHealth(),
    checkEmailJsHealth(),
  ]);

  const realtimeLabel =
    realtimeMode === 'realtime'
      ? 'Realtime active'
      : realtimeMode === 'polling'
      ? 'Polling fallback active'
      : realtimeMode === 'offline'
      ? 'Offline'
      : 'Connecting';

  const supabaseSummary: SupabaseDiagnosticSummary = {
    connected: supabaseHealth.connected,
    productCount: supabaseHealth.count,
    latencyMs: supabaseHealth.latencyMs,
    realtimeMode,
    detail: `${supabaseHealth.detail} · Sync: ${realtimeLabel}`,
  };

  checks.unshift(
    {
      id: 'supabase-status',
      label: 'Supabase POS — public.products & Realtime Sync',
      status: supabaseHealth.connected ? 'connected' : 'error',
      latencyMs: supabaseHealth.latencyMs,
      detail: supabaseSummary.detail,
    },
    {
      id: 'cloudinary-status',
      label: 'Cloudinary — Unsigned Product Image Uploads',
      status: cloudinaryHealth.connected ? 'connected' : 'error',
      latencyMs: cloudinaryHealth.latencyMs,
      detail: cloudinaryHealth.detail,
    },
    {
      id: 'emailjs-status',
      label: 'EmailJS — Password OTP (5 min) & Order Confirmation',
      status: !emailjsHealth.connected
        ? 'error'
        : emailjsHealth.lastSendError
          ? 'warning'
          : 'connected',
      latencyMs: emailjsHealth.latencyMs,
      detail: emailjsHealth.detail,
    }
  );

  // 6. Browser Local Storage Check
  let localOrderCount = 0;
  let localCartCount = 0;
  try {
    const rawOrders = localStorage.getItem('pos_orders');
    const parsedOrders = rawOrders ? JSON.parse(rawOrders) : [];
    localOrderCount = Array.isArray(parsedOrders) ? parsedOrders.length : 0;

    const rawCart = localStorage.getItem('pos_cart_items');
    const parsedCart = rawCart ? JSON.parse(rawCart) : [];
    localCartCount = Array.isArray(parsedCart) ? parsedCart.length : 0;

    checks.push({
      id: 'local-storage',
      label: 'Browser Persistence (Cart & Local Orders)',
      status: 'connected',
      detail: `Available — ${localOrderCount} local order${localOrderCount === 1 ? '' : 's'}, ${localCartCount} active cart line${localCartCount === 1 ? '' : 's'}`,
    });
  } catch {
    checks.push({
      id: 'local-storage',
      label: 'Browser Persistence (Cart & Local Orders)',
      status: 'warning',
      detail: 'Browser localStorage could not be read in this context.',
    });
  }

  return {
    checkedAt: new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    projectId: firebaseConfig.projectId,
    databaseId: firebaseConfig.firestoreDatabaseId,
    checks,
    supabase: supabaseSummary,
    cloudinary: cloudinaryHealth,
    emailjs: emailjsHealth,
    cloudOrderCount,
    cloudProductOverrideCount,
    localOrderCount,
    localCartCount,
  };
}

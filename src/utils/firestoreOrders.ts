import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  auth,
  db,
  handleFirestoreError,
  isAuthorizedAdminUser,
  OperationType,
} from '../firebase';
import { OrderDetails, Product } from '../types';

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

export async function syncOrderToFirestore(order: OrderDetails): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    // Guest shoppers keep local browser persistence without requiring login
    return;
  }

  const path = `orders/${order.orderId}`;
  try {
    const orderRef = doc(db, 'orders', order.orderId);
    const payload: Record<string, unknown> = {
      orderId: order.orderId,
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
        image: item.product.image,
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

    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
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
            image: String(raw.image || ''),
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

      return {
        orderId: String(data.orderId || docSnap.id),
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
          data.status === 'Dispatched' ||
          data.status === 'Delivered'
            ? data.status
            : 'Pending',
        createdAt: String(data.createdAtDisplay || data.createdAtIso || ''),
        createdAtIso: typeof data.createdAtIso === 'string' ? data.createdAtIso : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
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

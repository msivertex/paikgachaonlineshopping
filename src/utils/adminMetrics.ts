import { OrderDetails, Product, UserProfile } from '../types';

export const DEFAULT_LOW_STOCK_THRESHOLD = 35;

export interface CustomerSummary {
  id: string;
  name: string;
  phone: string;
  email?: string;
  unionArea: string;
  address: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
  orders: OrderDetails[];
  source: 'Order History' | 'Registered Account' | 'Order & Account';
}

export interface RevenueSummary {
  grossSubtotal: number;
  deliveryFees: number;
  discounts: number;
  netRevenue: number;
  averageOrderValue: number;
  codRevenue: number;
  mobileBankingRevenue: number;
  deliveredRevenue: number;
  activePipelineRevenue: number;
}

export interface DashboardMetrics {
  todaySales: number;
  todayOrderCount: number;
  totalOrders: number;
  pendingOrdersCount: number;
  confirmedOrdersCount: number;
  packedOrdersCount: number;
  shippedOrdersCount: number;
  dispatchedOrdersCount: number;
  deliveredOrdersCount: number;
  cancelledOrdersCount: number;
  returnedOrdersCount: number;
  lowStockProducts: Product[];
  lowStockThreshold: number;
  revenueSummary: RevenueSummary;
}

export function parseOrderDate(order: Pick<OrderDetails, 'createdAt' | 'createdAtIso'>): Date | null {
  if (order.createdAtIso) {
    const isoDate = new Date(order.createdAtIso);
    if (!Number.isNaN(isoDate.getTime())) {
      return isoDate;
    }
  }
  if (order.createdAt) {
    const parsed = new Date(order.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return null;
}

export function isSameCalendarDay(dateA: Date, dateB: Date): boolean {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

export function mergeOrdersById(
  cloudOrders: OrderDetails[],
  localOrders: OrderDetails[]
): OrderDetails[] {
  const byId = new Map<string, OrderDetails>();
  for (const order of localOrders) {
    byId.set(order.orderId, order);
  }
  for (const order of cloudOrders) {
    byId.set(order.orderId, order);
  }
  return Array.from(byId.values()).sort((a, b) => {
    const timeA = parseOrderDate(a)?.getTime() ?? 0;
    const timeB = parseOrderDate(b)?.getTime() ?? 0;
    return timeB - timeA;
  });
}

function normalizeCustomerKey(phone?: string, email?: string, name?: string): string {
  const cleanPhone = (phone || '').replace(/[^\d+]/g, '').trim();
  if (cleanPhone.length >= 6) {
    return `phone:${cleanPhone}`;
  }
  const cleanEmail = (email || '').trim().toLowerCase();
  if (cleanEmail) {
    return `email:${cleanEmail}`;
  }
  return `name:${(name || 'customer').trim().toLowerCase()}`;
}

export function extractRealCustomers(
  orders: OrderDetails[],
  localUser: UserProfile | null
): CustomerSummary[] {
  const byKey = new Map<string, CustomerSummary>();

  // Ensure orders are processed newest-first so first encountered createdAt is the latest
  const sortedOrders = [...orders].sort((a, b) => {
    const timeA = parseOrderDate(a)?.getTime() ?? 0;
    const timeB = parseOrderDate(b)?.getTime() ?? 0;
    return timeB - timeA;
  });

  for (const order of sortedOrders) {
    const key = normalizeCustomerKey(order.phone, order.email, order.customerName);
    const existing = byKey.get(key);
    const isExcludedSpend = order.status === 'Cancelled' || order.status === 'Returned';
    const amount = isExcludedSpend ? 0 : Number(order.total) || 0;

    if (existing) {
      existing.ordersCount += 1;
      existing.totalSpent += amount;
      existing.orders.push(order);
      if (!existing.email && order.email) {
        existing.email = order.email;
      }
      if (!existing.address && order.address) {
        existing.address = order.address;
      }
      if (!existing.lastOrderAt && order.createdAt) {
        existing.lastOrderAt = order.createdAt;
      }
    } else {
      byKey.set(key, {
        id: key,
        name: order.customerName || 'Customer',
        phone: order.phone || '—',
        email: order.email,
        unionArea: order.unionArea || 'Paikgacha, Khulna',
        address: order.address || '',
        ordersCount: 1,
        totalSpent: amount,
        lastOrderAt: order.createdAt || null,
        orders: [order],
        source: 'Order History',
      });
    }
  }

  if (localUser && (localUser.phone?.trim() || localUser.email?.trim() || localUser.name?.trim())) {
    const key = normalizeCustomerKey(localUser.phone, localUser.email, localUser.name);
    const existing = byKey.get(key);
    if (existing) {
      existing.source = 'Order & Account';
      if (!existing.email && localUser.email) {
        existing.email = localUser.email;
      }
      if (!existing.address && localUser.address) {
        existing.address = localUser.address;
      }
    } else {
      byKey.set(key, {
        id: key,
        name: localUser.name || 'Registered Shopper',
        phone: localUser.phone || '—',
        email: localUser.email || undefined,
        unionArea: localUser.unionArea || 'Paikgacha, Khulna',
        address: localUser.address || '',
        ordersCount: 0,
        totalSpent: 0,
        lastOrderAt: null,
        orders: [],
        source: 'Registered Account',
      });
    }
  }

  return Array.from(byKey.values()).sort((a, b) => {
    if (b.ordersCount !== a.ordersCount) return b.ordersCount - a.ordersCount;
    return b.totalSpent - a.totalSpent;
  });
}

export function computeDashboardMetrics(
  orders: OrderDetails[],
  products: Product[],
  lowStockThreshold: number = DEFAULT_LOW_STOCK_THRESHOLD,
  referenceDate: Date = new Date()
): DashboardMetrics {
  let todaySales = 0;
  let todayOrderCount = 0;
  let pendingOrdersCount = 0;
  let confirmedOrdersCount = 0;
  let packedOrdersCount = 0;
  let shippedOrdersCount = 0;
  let dispatchedOrdersCount = 0;
  let deliveredOrdersCount = 0;
  let cancelledOrdersCount = 0;
  let returnedOrdersCount = 0;

  let grossSubtotal = 0;
  let deliveryFees = 0;
  let discounts = 0;
  let netRevenue = 0;
  let codRevenue = 0;
  let mobileBankingRevenue = 0;
  let deliveredRevenue = 0;
  let activePipelineRevenue = 0;
  let billableOrdersCount = 0;

  for (const order of orders) {
    const orderTotal = Number(order.total) || 0;
    const orderSubtotal = Number(order.subtotal) || 0;
    const orderDelivery = Number(order.deliveryFee) || 0;
    const orderDiscount = Number(order.discount) || 0;
    const isExcluded = order.status === 'Cancelled' || order.status === 'Returned';

    if (!isExcluded) {
      billableOrdersCount += 1;
      grossSubtotal += orderSubtotal;
      deliveryFees += orderDelivery;
      discounts += orderDiscount;
      netRevenue += orderTotal;

      if (order.paymentMethod === 'cod') {
        codRevenue += orderTotal;
      } else {
        mobileBankingRevenue += orderTotal;
      }
    }

    if (order.status === 'Pending') {
      pendingOrdersCount += 1;
      activePipelineRevenue += orderTotal;
    } else if (order.status === 'Confirmed') {
      confirmedOrdersCount += 1;
      activePipelineRevenue += orderTotal;
    } else if (order.status === 'Packed') {
      packedOrdersCount += 1;
      activePipelineRevenue += orderTotal;
    } else if (order.status === 'Shipped') {
      shippedOrdersCount += 1;
      activePipelineRevenue += orderTotal;
    } else if (order.status === 'Dispatched') {
      dispatchedOrdersCount += 1;
      activePipelineRevenue += orderTotal;
    } else if (order.status === 'Delivered') {
      deliveredOrdersCount += 1;
      deliveredRevenue += orderTotal;
    } else if (order.status === 'Cancelled') {
      cancelledOrdersCount += 1;
    } else if (order.status === 'Returned') {
      returnedOrdersCount += 1;
    }

    const orderDate = parseOrderDate(order);
    if (orderDate && isSameCalendarDay(orderDate, referenceDate) && !isExcluded) {
      todaySales += orderTotal;
      todayOrderCount += 1;
    }
  }

  const totalOrders = orders.length;
  const averageOrderValue =
    billableOrdersCount > 0 ? Math.round(netRevenue / billableOrdersCount) : 0;

  const lowStockProducts = products
    .filter((product) => !product.inStock || product.stockCount <= lowStockThreshold)
    .sort((a, b) => a.stockCount - b.stockCount);

  return {
    todaySales,
    todayOrderCount,
    totalOrders,
    pendingOrdersCount,
    confirmedOrdersCount,
    packedOrdersCount,
    shippedOrdersCount,
    dispatchedOrdersCount,
    deliveredOrdersCount,
    cancelledOrdersCount,
    returnedOrdersCount,
    lowStockProducts,
    lowStockThreshold,
    revenueSummary: {
      grossSubtotal,
      deliveryFees,
      discounts,
      netRevenue,
      averageOrderValue,
      codRevenue,
      mobileBankingRevenue,
      deliveredRevenue,
      activePipelineRevenue,
    },
  };
}

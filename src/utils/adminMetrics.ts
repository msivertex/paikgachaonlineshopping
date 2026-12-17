import { OrderDetails, Product } from '../types';

export const DEFAULT_LOW_STOCK_THRESHOLD = 35;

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
  dispatchedOrdersCount: number;
  deliveredOrdersCount: number;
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
  let dispatchedOrdersCount = 0;
  let deliveredOrdersCount = 0;

  let grossSubtotal = 0;
  let deliveryFees = 0;
  let discounts = 0;
  let netRevenue = 0;
  let codRevenue = 0;
  let mobileBankingRevenue = 0;
  let deliveredRevenue = 0;
  let activePipelineRevenue = 0;

  for (const order of orders) {
    const orderTotal = Number(order.total) || 0;
    const orderSubtotal = Number(order.subtotal) || 0;
    const orderDelivery = Number(order.deliveryFee) || 0;
    const orderDiscount = Number(order.discount) || 0;

    grossSubtotal += orderSubtotal;
    deliveryFees += orderDelivery;
    discounts += orderDiscount;
    netRevenue += orderTotal;

    if (order.paymentMethod === 'cod') {
      codRevenue += orderTotal;
    } else {
      mobileBankingRevenue += orderTotal;
    }

    if (order.status === 'Pending') {
      pendingOrdersCount += 1;
      activePipelineRevenue += orderTotal;
    } else if (order.status === 'Confirmed') {
      confirmedOrdersCount += 1;
      activePipelineRevenue += orderTotal;
    } else if (order.status === 'Dispatched') {
      dispatchedOrdersCount += 1;
      activePipelineRevenue += orderTotal;
    } else if (order.status === 'Delivered') {
      deliveredOrdersCount += 1;
      deliveredRevenue += orderTotal;
    }

    const orderDate = parseOrderDate(order);
    if (orderDate && isSameCalendarDay(orderDate, referenceDate)) {
      todaySales += orderTotal;
      todayOrderCount += 1;
    }
  }

  const totalOrders = orders.length;
  const averageOrderValue = totalOrders > 0 ? Math.round(netRevenue / totalOrders) : 0;

  const lowStockProducts = products
    .filter((product) => !product.inStock || product.stockCount <= lowStockThreshold)
    .sort((a, b) => a.stockCount - b.stockCount);

  return {
    todaySales,
    todayOrderCount,
    totalOrders,
    pendingOrdersCount,
    confirmedOrdersCount,
    dispatchedOrdersCount,
    deliveredOrdersCount,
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

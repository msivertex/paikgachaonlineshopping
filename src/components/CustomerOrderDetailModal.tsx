import React, { useEffect, useState } from 'react';
import {
  X,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Package,
  Truck,
  MapPin,
  Phone,
  Mail,
  FileText,
  Download,
  Loader2,
  AlertCircle,
  RotateCcw,
  CreditCard,
  Box,
  Radio,
  Navigation,
  ClipboardList,
} from 'lucide-react';
import { OrderDetails, OrderStatus } from '../types';
import { getCartItemUnitPrice } from '../utils/pricing';
import { downloadInvoicePdf } from '../utils/pdfGenerator';
import { handleProductImageError, resolveProductImageUrl } from '../utils/productImages';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export interface TrackingStage {
  key: 'Pending' | 'Confirmed' | 'Packing' | 'Shipped' | 'Out for Delivery' | 'Delivered';
  label: string;
  banglaLabel: string;
  description: string;
}

export const ORDER_TRACKING_STAGES: TrackingStage[] = [
  {
    key: 'Pending',
    label: 'Pending',
    banglaLabel: 'অর্ডার গ্রহণ',
    description: 'Order received and queued at Paikgacha Online Shopping.',
  },
  {
    key: 'Confirmed',
    label: 'Confirmed',
    banglaLabel: 'নিশ্চিত হয়েছে',
    description: 'Order verified by our Paikgacha sourcing & fulfillment desk.',
  },
  {
    key: 'Packing',
    label: 'Packing',
    banglaLabel: 'প্যাকিং চলছে',
    description: 'Items quality-checked and hygienically packed for dispatch.',
  },
  {
    key: 'Shipped',
    label: 'Shipped',
    banglaLabel: 'কুরিয়ারে পাঠানো',
    description: 'Parcel handed over to courier / regional transit hub.',
  },
  {
    key: 'Out for Delivery',
    label: 'Out for Delivery',
    banglaLabel: 'ডেলিভারির পথে',
    description: 'Delivery agent is on the way to your doorstep.',
  },
  {
    key: 'Delivered',
    label: 'Delivered',
    banglaLabel: 'ডেলিভারি সম্পন্ন',
    description: 'Order successfully delivered to the recipient.',
  },
];

export function getTrackingStageIndex(status: OrderStatus): number {
  switch (status) {
    case 'Pending':
      return 0;
    case 'Confirmed':
      return 1;
    case 'Packed':
      return 2;
    case 'Shipped':
      return 3;
    case 'Dispatched':
    case 'Out for Delivery':
      return 4;
    case 'Delivered':
      return 5;
    default:
      return -1;
  }
}

export function getDisplayStatusLabel(status: OrderStatus): string {
  switch (status) {
    case 'Packed':
      return 'Packing';
    case 'Dispatched':
      return 'Out for Delivery';
    default:
      return status;
  }
}

export function getCustomerOrderStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'Pending':
      return 'bg-amber-100 text-amber-900 border-amber-200';
    case 'Confirmed':
      return 'bg-sky-100 text-sky-900 border-sky-200';
    case 'Packed':
      return 'bg-indigo-100 text-indigo-900 border-indigo-200';
    case 'Shipped':
      return 'bg-purple-100 text-purple-900 border-purple-200';
    case 'Dispatched':
    case 'Out for Delivery':
      return 'bg-cyan-100 text-cyan-900 border-cyan-200';
    case 'Delivered':
      return 'bg-emerald-100 text-emerald-900 border-emerald-200';
    case 'Cancelled':
      return 'bg-rose-100 text-rose-900 border-rose-200';
    case 'Returned':
      return 'bg-slate-200 text-slate-800 border-slate-300';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
  }
}

interface CustomerOrderDetailModalProps {
  order: OrderDetails | null;
  isLiveTracking: boolean;
  onClose: () => void;
  onViewInvoice: (order: OrderDetails) => void;
}

export const CustomerOrderDetailModal: React.FC<CustomerOrderDetailModalProps> = ({
  order,
  isLiveTracking,
  onClose,
  onViewInvoice,
}) => {
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [activeView, setActiveView] = useState<'tracking' | 'summary'>('tracking');

  useBodyScrollLock(Boolean(order));

  useEffect(() => {
    if (order) {
      setActiveView('tracking');
    }
  }, [order?.orderId]);

  useEffect(() => {
    if (!order) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const currentStageIndex = getTrackingStageIndex(order.status);
  const displayStatus = getDisplayStatusLabel(order.status);
  const isCancelled = order.status === 'Cancelled';
  const isReturned = order.status === 'Returned';
  const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0);

  const handleDownloadPdf = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      await downloadInvoicePdf(order);
    } catch (err) {
      console.error('Failed to download customer invoice PDF:', err);
    } finally {
      setTimeout(() => setIsDownloadingPdf(false), 300);
    }
  };

  const getPaymentLabel = (method: OrderDetails['paymentMethod']) => {
    switch (method) {
      case 'cod':
        return 'Cash on Delivery (হাতে পেয়ে মূল্য পরিশোধ)';
      case 'bkash':
        return 'bKash Mobile Banking';
      case 'nagad':
        return 'Nagad Mobile Banking';
      case 'rocket':
        return 'Rocket Mobile Banking';
      default:
        return String(method).toUpperCase();
    }
  };

  const getStageIcon = (stageKey: TrackingStage['key'], isReached: boolean) => {
    const iconClass = isReached ? 'w-3.5 h-3.5 text-white' : 'w-3.5 h-3.5 text-slate-400';
    switch (stageKey) {
      case 'Pending':
        return <Clock className={iconClass} />;
      case 'Confirmed':
        return <CheckCircle2 className={iconClass} />;
      case 'Packing':
        return <Box className={iconClass} />;
      case 'Shipped':
        return <Truck className={iconClass} />;
      case 'Out for Delivery':
        return <Navigation className={iconClass} />;
      case 'Delivered':
        return <Package className={iconClass} />;
    }
  };

  const getStageTimestamp = (idx: number): string | null => {
    if (idx === 0) {
      return order.createdAt || null;
    }
    if (idx === currentStageIndex && order.updatedAt) {
      return order.updatedAt;
    }
    return null;
  };

  return (
    <div
      id="customer-order-detail-modal"
      className="fixed inset-0 z-[60] overflow-hidden bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-order-detail-title"
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[calc(100dvh-1rem)] sm:max-h-[90dvh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200 flex flex-col">
        {/* Sticky Top Header with 44px Back & Close Buttons */}
        <div className="sticky top-0 z-20 px-3 py-2.5 sm:px-5 sm:py-4 bg-slate-900 text-white flex items-center justify-between gap-2 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              id="back-customer-order-detail-btn"
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/15 cursor-pointer shrink-0"
              aria-label="Back to Orders"
              title="Back to Orders"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="space-y-0.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span
                  id="customer-order-detail-title"
                  className="font-mono font-black text-emerald-400 text-sm sm:text-lg tracking-tight break-all"
                >
                  {order.orderId}
                </span>
                <span
                  id="customer-order-detail-status-badge"
                  className={`px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-extrabold border ${getCustomerOrderStatusBadgeClass(
                    order.status
                  )}`}
                >
                  {displayStatus}
                </span>
                {isLiveTracking && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-700/80 text-emerald-300 text-[10px] font-bold">
                    <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
                    <span>Live Sync</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-300 flex items-center gap-1.5 truncate">
                <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="truncate">Placed on {order.createdAt}</span>
              </p>
            </div>
          </div>

          <button
            id="close-customer-order-detail-btn"
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/15 cursor-pointer shrink-0"
            aria-label="Close order details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-Navigation Bar: Tracking Timeline vs Order Details + Quick PDF Voucher */}
        <div className="px-3.5 sm:px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="inline-flex p-1 rounded-xl bg-slate-200/80 gap-1">
            <button
              id="order-detail-tab-tracking"
              type="button"
              onClick={() => setActiveView('tracking')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeView === 'tracking'
                  ? 'bg-white text-emerald-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Truck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Order Tracking</span>
            </button>
            <button
              id="order-detail-tab-summary"
              type="button"
              onClick={() => setActiveView('summary')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeView === 'summary'
                  ? 'bg-white text-emerald-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5 text-emerald-700" />
              <span>Items &amp; Address ({totalQuantity})</span>
            </button>
          </div>

          <button
            type="button"
            disabled={isDownloadingPdf}
            onClick={() => void handleDownloadPdf()}
            className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold flex items-center gap-1.5 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {isDownloadingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>PDF Voucher</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 space-y-5 flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {/* Detailed Order Tracking Timeline */}
          {activeView === 'tracking' && (
            <div
              id="customer-order-tracking-stepper"
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-emerald-700" />
                  <span>Delivery Status Timeline (অর্ডার ট্র্যাকিং)</span>
                </h3>
                <span className="text-[11px] text-slate-500 font-medium">
                  {isLiveTracking
                    ? 'Updates automatically in real time'
                    : 'Current fulfillment stage'}
                </span>
              </div>

              {isCancelled || isReturned ? (
                <div
                  id="customer-order-cancelled-state"
                  className={`p-4 rounded-xl border text-xs space-y-2 ${
                    isCancelled
                      ? 'bg-rose-50 border-rose-200 text-rose-900'
                      : 'bg-slate-100 border-slate-300 text-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {isCancelled ? (
                      <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <RotateCcw className="w-4 h-4 text-slate-600 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="font-extrabold">
                        {isCancelled
                          ? 'Order Cancelled (অর্ডার বাতিল করা হয়েছে)'
                          : 'Order Returned (পণ্য রিটার্ন করা হয়েছে)'}
                      </p>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] opacity-85">
                        <span>Placed: {order.createdAt}</span>
                        {order.updatedAt && <span>Updated: {order.updatedAt}</span>}
                      </div>
                      <p className="text-[11px] opacity-85 pt-0.5 leading-relaxed">
                        Need help? Contact Paikgacha Online Shopping at +880 1614-261129 or
                        paikgachaonlineshopping@gmail.com.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <ol className="relative space-y-0">
                  {ORDER_TRACKING_STAGES.map((stage, idx) => {
                    const isReached = currentStageIndex >= idx;
                    const isCurrent = currentStageIndex === idx;
                    const isCompleted = currentStageIndex > idx;
                    const isLast = idx === ORDER_TRACKING_STAGES.length - 1;
                    const timestamp = getStageTimestamp(idx);

                    return (
                      <li
                        key={stage.key}
                        data-tracking-step={stage.key}
                        data-step-current={isCurrent ? 'true' : 'false'}
                        className="relative flex gap-3 pb-4 last:pb-0"
                      >
                        {/* Vertical Connector Line */}
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className={`absolute left-[15px] top-8 bottom-0 w-0.5 ${
                              isCompleted ? 'bg-emerald-600' : 'bg-slate-200'
                            }`}
                          />
                        )}

                        {/* Step Icon Node */}
                        <div
                          className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 transition-all ${
                            isReached
                              ? 'bg-emerald-600 border-emerald-600 shadow-xs'
                              : 'bg-white border-slate-200'
                          } ${isCurrent ? 'ring-4 ring-emerald-500/25' : ''}`}
                        >
                          {getStageIcon(stage.key, isReached)}
                        </div>

                        {/* Step Content */}
                        <div
                          className={`flex-1 min-w-0 rounded-xl px-3 py-2 border transition-colors ${
                            isCurrent
                              ? 'bg-emerald-50 border-emerald-300 shadow-2xs'
                              : isCompleted
                              ? 'bg-white border-emerald-100'
                              : 'bg-white/60 border-slate-200/70'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                              <span
                                className={`text-xs font-extrabold ${
                                  isCurrent
                                    ? 'text-emerald-950'
                                    : isCompleted
                                    ? 'text-slate-900'
                                    : 'text-slate-400'
                                }`}
                              >
                                {stage.label}
                              </span>
                              <span
                                className={`text-[10px] font-medium ${
                                  isReached ? 'text-slate-500' : 'text-slate-400'
                                }`}
                              >
                                ({stage.banglaLabel})
                              </span>
                              {isCurrent && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-700 text-white text-[9px] font-extrabold uppercase tracking-wider">
                                  Current
                                </span>
                              )}
                            </div>

                            {timestamp ? (
                              <span className="text-[10px] font-mono font-semibold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                                {timestamp}
                              </span>
                            ) : (
                              <span
                                className={`text-[10px] font-semibold ${
                                  isCompleted
                                    ? 'text-emerald-700'
                                    : isCurrent
                                    ? 'text-emerald-800'
                                    : 'text-slate-400'
                                }`}
                              >
                                {isCompleted ? 'Completed' : isCurrent ? 'In Progress' : 'Pending'}
                              </span>
                            )}
                          </div>

                          <p
                            className={`text-[11px] mt-0.5 leading-snug break-words ${
                              isReached ? 'text-slate-600' : 'text-slate-400'
                            }`}
                          >
                            {stage.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          )}

          {/* Delivery & Payment Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 min-w-0">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                Recipient &amp; Delivery Address
              </span>
              <p className="font-bold text-slate-900 text-sm break-words">{order.customerName}</p>
              <p className="flex items-center gap-1.5 text-slate-700">
                <Phone className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span className="font-mono font-semibold break-all">{order.phone}</span>
              </p>
              {order.email && (
                <p className="flex items-center gap-1.5 text-slate-600 min-w-0">
                  <Mail className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                  <span className="break-all">{order.email}</span>
                </p>
              )}
              <p className="flex items-start gap-1.5 text-slate-700 pt-0.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span className="break-words">{order.address}</span>
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 min-w-0">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                Payment &amp; Shipping Method
              </span>
              <p className="flex items-center gap-1.5 text-slate-800 font-semibold break-words">
                <CreditCard className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span>{getPaymentLabel(order.paymentMethod)}</span>
              </p>
              <p className="flex items-start gap-1.5 text-slate-700">
                <Truck className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span className="break-words">
                  {order.courierService || 'POS Express Home Delivery (Paikgacha Hub)'}
                </span>
              </p>
              <p className="text-slate-600 break-words">
                <span className="font-semibold text-slate-500">Area:</span> {order.unionArea}
              </p>
              {order.deliveryNote && (
                <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 break-words">
                  <strong>Note:</strong> {order.deliveryNote}
                </p>
              )}
            </div>
          </div>

          {/* Ordered Items */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Order Items ({totalQuantity})
              </h4>
            </div>
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white overflow-hidden">
              {order.items.map((item, idx) => {
                const unitPrice = getCartItemUnitPrice(item);
                const lineTotal = unitPrice * item.quantity;
                return (
                  <div
                    key={`${item.product.id}-${idx}`}
                    className="p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={resolveProductImageUrl(item.product.image, item.product)}
                        alt={item.product.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => handleProductImageError(e, item.product)}
                        className="w-11 h-11 rounded-xl object-cover bg-slate-100 border border-slate-200 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 break-words leading-snug">
                          {item.product.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.selectedOption || item.product.unit || 'Standard'} · Qty:{' '}
                          <strong className="text-slate-700">{item.quantity}</strong> × ৳{unitPrice}
                        </p>
                      </div>
                    </div>
                    <span className="font-extrabold text-slate-900 whitespace-nowrap">
                      ৳{lineTotal}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Financial Breakdown */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Items Subtotal</span>
              <span className="font-semibold text-slate-900">৳{order.subtotal}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount</span>
                <span>-৳{order.discount}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Delivery Charge</span>
              <span className="font-semibold text-slate-900">৳{order.deliveryFee}</span>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 font-black text-slate-950 text-sm">
              <span>Grand Total (সর্বমোট)</span>
              <span className="text-emerald-700 text-base">৳{order.total}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions: View Invoice, Download PDF Voucher, Back */}
        <div className="px-3.5 py-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
          >
            Back to Orders
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="customer-detail-view-invoice-btn"
              type="button"
              onClick={() => onViewInvoice(order)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-700" />
              <span>View / Print Invoice</span>
            </button>

            <button
              id="customer-detail-download-pdf-btn"
              type="button"
              disabled={isDownloadingPdf}
              onClick={() => void handleDownloadPdf()}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isDownloadingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Downloading...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF Voucher</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

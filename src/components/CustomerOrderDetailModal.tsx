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
} from 'lucide-react';
import { OrderDetails, OrderStatus } from '../types';
import { getCartItemUnitPrice } from '../utils/pricing';
import { downloadInvoicePdf } from '../utils/pdfGenerator';
import { handleProductImageError, resolveProductImageUrl } from '../utils/productImages';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export interface TrackingStage {
  key: 'Pending' | 'Confirmed' | 'Packed' | 'Shipped' | 'Delivered';
  label: string;
  banglaLabel: string;
}

export const ORDER_TRACKING_STAGES: TrackingStage[] = [
  { key: 'Pending', label: 'Pending', banglaLabel: 'অর্ডার গ্রহণ' },
  { key: 'Confirmed', label: 'Confirmed', banglaLabel: 'নিশ্চিত হয়েছে' },
  { key: 'Packed', label: 'Packed', banglaLabel: 'প্যাকিং সম্পন্ন' },
  { key: 'Shipped', label: 'Shipped', banglaLabel: 'কুরিয়ারে পাঠানো' },
  { key: 'Delivered', label: 'Delivered', banglaLabel: 'ডেলিভারি সম্পন্ন' },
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
    case 'Dispatched':
      return 3;
    case 'Delivered':
      return 4;
    default:
      return -1;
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
    case 'Dispatched':
      return 'bg-purple-100 text-purple-900 border-purple-200';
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

  useBodyScrollLock(Boolean(order));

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
      case 'Packed':
        return <Box className={iconClass} />;
      case 'Shipped':
        return <Truck className={iconClass} />;
      case 'Delivered':
        return <Package className={iconClass} />;
    }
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
              aria-label="Back to My Orders"
              title="Back to My Orders"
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
                  {order.status}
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

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 space-y-5 flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {/* Live Order Tracking Stepper */}
          <div
            id="customer-order-tracking-stepper"
            className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-emerald-700" />
                <span>Order Tracking (অর্ডার ট্র্যাকিং)</span>
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">
                {isLiveTracking
                  ? 'Status updates automatically in real time'
                  : 'Current fulfillment stage'}
              </span>
            </div>

            {isCancelled || isReturned ? (
              <div
                className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                  isCancelled
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-slate-100 border-slate-300 text-slate-800'
                }`}
              >
                {isCancelled ? (
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <RotateCcw className="w-4 h-4 text-slate-600 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold">
                    {isCancelled
                      ? 'Order Cancelled (অর্ডার বাতিল করা হয়েছে)'
                      : 'Order Returned (পণ্য রিটার্ন করা হয়েছে)'}
                  </p>
                  <p className="text-[11px] opacity-85 mt-0.5">
                    Need help? Contact Paikgacha Online Shopping at +880 1614-261129 or
                    paikgachaonlineshopping@gmail.com.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2 pt-1">
                {ORDER_TRACKING_STAGES.map((stage, idx) => {
                  const isReached = currentStageIndex >= idx;
                  const isCurrent = currentStageIndex === idx;
                  return (
                    <div key={stage.key} className="relative flex flex-col items-center text-center">
                      {idx < ORDER_TRACKING_STAGES.length - 1 && (
                        <div
                          className={`hidden sm:block absolute top-4 left-1/2 w-full h-0.5 -z-0 ${
                            currentStageIndex > idx ? 'bg-emerald-600' : 'bg-slate-200'
                          }`}
                        />
                      )}
                      <div
                        className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                          isReached
                            ? 'bg-emerald-600 border-emerald-600 shadow-xs'
                            : 'bg-white border-slate-200'
                        } ${isCurrent ? 'ring-4 ring-emerald-500/20' : ''}`}
                      >
                        {getStageIcon(stage.key, isReached)}
                      </div>
                      <span
                        className={`mt-1.5 text-[10px] sm:text-[11px] font-extrabold leading-tight ${
                          isReached ? 'text-emerald-900' : 'text-slate-400'
                        }`}
                      >
                        {stage.label}
                      </span>
                      <span className="text-[9px] text-slate-500 leading-tight hidden sm:block mt-0.5">
                        {stage.banglaLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Delivery & Payment Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                Recipient &amp; Delivery Address
              </span>
              <p className="font-bold text-slate-900 text-sm">{order.customerName}</p>
              <p className="flex items-center gap-1.5 text-slate-700">
                <Phone className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span className="font-mono font-semibold">{order.phone}</span>
              </p>
              {order.email && (
                <p className="flex items-center gap-1.5 text-slate-600 truncate">
                  <Mail className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                  <span className="truncate">{order.email}</span>
                </p>
              )}
              <p className="flex items-start gap-1.5 text-slate-700 pt-0.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{order.address}</span>
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                Payment &amp; Shipping Method
              </span>
              <p className="flex items-center gap-1.5 text-slate-800 font-semibold">
                <CreditCard className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span>{getPaymentLabel(order.paymentMethod)}</span>
              </p>
              <p className="flex items-start gap-1.5 text-slate-700">
                <Truck className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>
                  {order.courierService || 'POS Express Home Delivery (Paikgacha Hub)'}
                </span>
              </p>
              <p className="text-slate-600">
                <span className="font-semibold text-slate-500">Area:</span> {order.unionArea}
              </p>
              {order.deliveryNote && (
                <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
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
                        <p className="font-bold text-slate-900 truncate">{item.product.title}</p>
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

        {/* Footer Actions: View Invoice, Download PDF, Back */}
        <div className="px-3.5 py-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
          >
            Back to My Orders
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
                  <span>Download PDF</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

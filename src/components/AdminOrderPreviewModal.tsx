import React, { useEffect, useState } from 'react';
import {
  X,
  ArrowLeft,
  Printer,
  Download,
  FileText,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Calendar,
  StickyNote,
  Truck,
  CheckCircle2,
  Loader2,
  ArrowRight,
  RotateCcw,
  Ban,
  AlertCircle,
} from 'lucide-react';
import { OrderDetails, OrderStatus } from '../types';
import { getCartItemUnitPrice } from '../utils/pricing';
import { downloadInvoicePdf } from '../utils/pdfGenerator';
import { triggerPrintInvoice } from '../utils/printHelper';
import { handleProductImageError, resolveProductImageUrl } from '../utils/productImages';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const PRIMARY_STATUS_FLOW: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Packed',
  'Shipped',
  'Delivered',
];

const EXCEPTION_STATUSES: OrderStatus[] = ['Cancelled', 'Returned'];

interface AdminOrderPreviewModalProps {
  order: OrderDetails | null;
  isUpdatingStatus: boolean;
  statusFeedback: string | null;
  statusError: string | null;
  onClose: () => void;
  onChangeStatus: (order: OrderDetails, nextStatus: OrderStatus) => Promise<void> | void;
  onOpenInvoicePreview: (order: OrderDetails) => void;
}

function formatPaymentMethod(method: OrderDetails['paymentMethod']): string {
  switch (method) {
    case 'cod':
      return 'Cash on Delivery (COD)';
    case 'bkash':
      return 'bKash Mobile Banking';
    case 'nagad':
      return 'Nagad Mobile Banking';
    case 'rocket':
      return 'Rocket Mobile Banking';
    default:
      return String(method).toUpperCase();
  }
}

export function getStatusColorClasses(status: OrderStatus): string {
  switch (status) {
    case 'Pending':
      return 'bg-amber-50 text-amber-800 border-amber-300';
    case 'Confirmed':
      return 'bg-blue-50 text-blue-800 border-blue-300';
    case 'Packed':
      return 'bg-indigo-50 text-indigo-800 border-indigo-300';
    case 'Shipped':
    case 'Dispatched':
      return 'bg-cyan-50 text-cyan-800 border-cyan-300';
    case 'Delivered':
      return 'bg-emerald-50 text-emerald-800 border-emerald-300';
    case 'Cancelled':
      return 'bg-rose-50 text-rose-800 border-rose-300';
    case 'Returned':
      return 'bg-orange-50 text-orange-800 border-orange-300';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-300';
  }
}

export const AdminOrderPreviewModal: React.FC<AdminOrderPreviewModalProps> = ({
  order,
  isUpdatingStatus,
  statusFeedback,
  statusError,
  onClose,
  onChangeStatus,
  onOpenInvoicePreview,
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

  const formatBDT = (amount: number) => `৳${amount.toLocaleString('en-BD')}`;

  const handleDirectDownloadPdf = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      await downloadInvoicePdf(order);
    } finally {
      setTimeout(() => setIsDownloadingPdf(false), 300);
    }
  };

  return (
    <div
      id="admin-order-preview-modal"
      className="fixed inset-0 z-50 overflow-hidden bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-order-preview-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[calc(100dvh-1rem)] sm:max-h-[90dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 shrink-0 bg-slate-950 text-white px-3.5 sm:px-6 py-3 sm:py-4 border-b border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <button
                type="button"
                onClick={onClose}
                className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label="Back to Orders"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="admin-order-preview-title"
                    className="text-sm sm:text-base font-extrabold tracking-tight font-mono break-all"
                  >
                    Order {order.orderId}
                  </h2>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${getStatusColorClasses(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 flex items-center gap-1.5 truncate">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Placed on {order.createdAt}</span>
                </p>
              </div>
            </div>

            <button
              id="close-order-preview-modal-btn"
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Close Order Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="order-preview-open-invoice-btn"
              type="button"
              onClick={() => onOpenInvoicePreview(order)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span>View Invoice</span>
            </button>

            <button
              id="order-preview-print-invoice-btn"
              type="button"
              onClick={() => triggerPrintInvoice(order)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-amber-400" />
              <span>Print</span>
            </button>

            <button
              id="order-preview-download-pdf-btn"
              type="button"
              onClick={() => void handleDirectDownloadPdf()}
              disabled={isDownloadingPdf}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isDownloadingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>PDF...</span>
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

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-5 sm:space-y-6">
          {/* Status Workflow Controls */}
          <section
            aria-label="Order Status Workflow"
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold text-slate-900">
                Fulfillment Status Flow
              </h3>
              {isUpdatingStatus && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Saving status...
                </span>
              )}
            </div>

            {/* Primary Pipeline: Pending -> Confirmed -> Packed -> Shipped -> Delivered */}
            <div className="flex flex-wrap items-center gap-2">
              {PRIMARY_STATUS_FLOW.map((step, index) => {
                const isActive = order.status === step;
                return (
                  <React.Fragment key={step}>
                    <button
                      id={`status-btn-${step.toLowerCase()}`}
                      type="button"
                      disabled={isUpdatingStatus || isActive}
                      onClick={() => void onChangeStatus(order, step)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors border whitespace-nowrap cursor-pointer disabled:cursor-default ${
                        isActive
                          ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-emerald-50 hover:border-emerald-400 hover:text-emerald-900'
                      }`}
                    >
                      {step}
                    </button>
                    {index < PRIMARY_STATUS_FLOW.length - 1 && (
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 hidden sm:block" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Exception Actions: Cancelled & Returned */}
            <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-500 mr-1">
                Exception Status:
              </span>
              {EXCEPTION_STATUSES.map((status) => {
                const isActive = order.status === status;
                return (
                  <button
                    key={status}
                    id={`status-btn-${status.toLowerCase()}`}
                    type="button"
                    disabled={isUpdatingStatus || isActive}
                    onClick={() => void onChangeStatus(order, status)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors border whitespace-nowrap cursor-pointer disabled:cursor-default ${
                      isActive
                        ? status === 'Cancelled'
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-orange-600 text-white border-orange-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-800'
                    }`}
                  >
                    {status === 'Cancelled' ? (
                      <Ban className="w-3.5 h-3.5" />
                    ) : (
                      <RotateCcw className="w-3.5 h-3.5" />
                    )}
                    <span>{status}</span>
                  </button>
                );
              })}
            </div>

            {statusFeedback && (
              <div
                role="status"
                className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{statusFeedback}</span>
              </div>
            )}

            {statusError && (
              <div
                role="alert"
                className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{statusError}</span>
              </div>
            )}
          </section>

          {/* Customer & Delivery Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-200 space-y-2">
              <h3 className="text-xs font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                Customer Information
              </h3>
              <p className="text-sm font-extrabold text-slate-900">{order.customerName}</p>
              <p className="flex items-center gap-2 text-slate-700">
                <Phone className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span className="font-mono font-bold">{order.phone}</span>
              </p>
              {order.email && (
                <p className="flex items-center gap-2 text-slate-600">
                  <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>{order.email}</span>
                </p>
              )}
              <p className="flex items-start gap-2 text-slate-700 pt-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>{order.unionArea}</strong>
                  <br />
                  {order.address}
                </span>
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-2">
              <h3 className="text-xs font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                Payment, Logistics &amp; Note
              </h3>
              <p className="flex items-center gap-2 text-slate-700">
                <CreditCard className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span>
                  <span className="text-slate-500">Payment:</span>{' '}
                  <strong className="text-slate-900">
                    {formatPaymentMethod(order.paymentMethod)}
                  </strong>
                </span>
              </p>
              <p className="flex items-center gap-2 text-slate-700">
                <Truck className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                <span>
                  <span className="text-slate-500">Delivery Method:</span>{' '}
                  <strong className="text-slate-900">
                    {order.courierService || 'POS Express Local Rider'}
                  </strong>
                </span>
              </p>
              <p className="flex items-start gap-2 text-slate-700 pt-1">
                <StickyNote className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                <span>
                  <span className="text-slate-500">Order Note:</span>{' '}
                  <span className="text-slate-900">
                    {order.deliveryNote?.trim() || 'No special delivery note provided.'}
                  </span>
                </span>
              </p>
            </div>
          </div>

          {/* Ordered Items Table */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold text-slate-900">
              Ordered Items ({order.items.length})
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <th className="py-2.5 px-4">Product</th>
                    <th className="py-2.5 px-4">Variant / Pack</th>
                    <th className="py-2.5 px-4 text-right">Unit Price</th>
                    <th className="py-2.5 px-4 text-center">Qty</th>
                    <th className="py-2.5 px-4 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items.map((item, idx) => {
                    const unitPrice = getCartItemUnitPrice(item);
                    return (
                      <tr key={`${item.product.id}-${idx}`}>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={resolveProductImageUrl(item.product.image, item.product)}
                              alt={item.product.title}
                              referrerPolicy="no-referrer"
                              onError={(e) => handleProductImageError(e, item.product)}
                              className="w-9 h-9 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900">{item.product.title}</p>
                              <p className="text-[11px] font-mono text-slate-500">
                                {item.product.id}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          {item.selectedOption || item.product.unit || 'Standard'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                          {formatBDT(unitPrice)}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold tabular-nums text-slate-900">
                          {item.quantity}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-extrabold tabular-nums text-slate-900">
                          {formatBDT(unitPrice * item.quantity)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals Summary */}
          <div className="flex justify-end">
            <div className="w-full sm:w-80 rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal</span>
                <span className="font-mono font-bold tabular-nums text-slate-900">
                  {formatBDT(order.subtotal)}
                </span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">-{formatBDT(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge</span>
                <span className="font-mono font-bold tabular-nums text-slate-900">
                  {formatBDT(order.deliveryFee)}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-300 flex justify-between items-baseline">
                <span className="text-sm font-extrabold text-slate-900">Grand Total</span>
                <span className="text-lg font-black font-mono tabular-nums text-emerald-800">
                  {formatBDT(order.total)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <span className="text-[11px] sm:text-xs text-slate-500 break-words">
            Status updates sync immediately to Command Center counts and Firestore.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  Printer,
  Download,
  X,
  ArrowLeft,
  CheckCircle2,
  Truck,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CreditCard,
  ShieldCheck,
  Package,
  Sparkles,
  Loader2,
  FileText,
} from 'lucide-react';
import { OrderDetails } from '../types';
import { downloadInvoicePdf } from '../utils/pdfGenerator';
import { triggerPrintInvoice } from '../utils/printHelper';
import { BrandLogo } from './BrandLogo';
import { getCartItemUnitPrice } from '../utils/pricing';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const MSI_VERTEX_LOGO = '/assets/aistudio/msi-vertex-logo_1b281246.png';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: OrderDetails | null;
  autoPrint?: boolean;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  onClose,
  order,
  autoPrint = false,
}) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  useBodyScrollLock(Boolean(isOpen && order));

  useEffect(() => {
    if (!isOpen || !order) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, order, onClose]);

  useEffect(() => {
    if (isOpen && autoPrint && order) {
      const timer = setTimeout(() => {
        triggerPrintInvoice(order);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [isOpen, autoPrint, order]);

  if (!isOpen || !order) return null;

  const handlePrint = () => {
    if (order) {
      triggerPrintInvoice(order);
    }
  };

  const handleDownloadPdf = async () => {
    if (!order || isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      await downloadInvoicePdf(order);
    } catch (err) {
      console.error('Failed to download PDF:', err);
    } finally {
      setTimeout(() => {
        setIsGeneratingPdf(false);
      }, 300);
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'cod':
        return 'Cash on Delivery (হাতে পেয়ে মূল্য পরিশোধ)';
      case 'bkash':
        return 'bKash Mobile Banking (বিকাশ)';
      case 'nagad':
        return 'Nagad Mobile Banking (নগদ)';
      case 'rocket':
        return 'Rocket Banking (রকেট)';
      default:
        return method.toUpperCase();
    }
  };

  const courierService =
    order.courierService ||
    (order.unionArea.includes('Khulna')
      ? 'Sundarban Courier / Khulna Express'
      : 'POS Express Paikgacha Local Rider (পাইকগাছা হোম ডেলিভারি)');

  return (
    <div
      id="invoice-modal-overlay"
      className="fixed inset-0 z-[70] overflow-hidden bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white print:static print:overflow-visible"
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice ${order.orderId}`}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl max-h-[calc(100dvh-1rem)] sm:max-h-[92dvh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col print:max-h-none print:border-none print:shadow-none print:my-0 print:rounded-none">
        
        {/* Sticky On-Screen Action Header with 44px Back & Close Buttons (Hidden during print) */}
        <div className="sticky top-0 z-20 px-3 py-2.5 sm:px-4 sm:py-3.5 bg-slate-900 text-white border-b border-slate-800 space-y-2.5 shrink-0 print:hidden">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <button
                id="back-invoice-modal-btn"
                type="button"
                onClick={onClose}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/15 cursor-pointer shrink-0"
                aria-label="Back from invoice"
                title="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="hidden sm:block shrink-0">
                <BrandLogo variant="sidebar" imgClassName="h-9 w-auto rounded-lg bg-white p-0.5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold tracking-tight truncate">
                  Official Order Invoice &amp; Receipt
                </h3>
                <p className="text-[11px] text-slate-400 truncate">
                  Order ID: <span className="font-mono text-emerald-400 font-bold">{order.orderId}</span>
                </p>
              </div>
            </div>

            <button
              id="close-invoice-modal-btn"
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/15 cursor-pointer shrink-0"
              aria-label="Close invoice"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Download PDF Button */}
            <button
              id="download-pdf-invoice-btn"
              type="button"
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="min-h-[40px] px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer disabled:opacity-60"
              title="Download PDF file directly to your device"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </>
              )}
            </button>

            {/* Print Button */}
            <button
              id="print-invoice-btn"
              type="button"
              onClick={handlePrint}
              className="min-h-[40px] px-3.5 py-2 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer"
              title="Open Print dialog or Save as PDF"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span>Print</span>
            </button>

            <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800/80 px-2.5 py-1 rounded-full font-mono ml-auto hidden sm:inline-block">
              PDF / Print Ready
            </span>
          </div>
        </div>

        {/* ======================================================== */}
        {/* PRINTABLE INVOICE CONTENT CANVAS (#printable-invoice)     */}
        {/* ======================================================== */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain print:overflow-visible">
        <div
          id="printable-invoice"
          className="p-4 sm:p-8 bg-white text-slate-900 font-sans space-y-6 print:p-4 print:space-y-4"
        >
          {/* 1. Header Banner & Store Identity */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b-2 border-emerald-700">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-3">
                <BrandLogo variant="invoice" imgClassName="h-12 sm:h-14 w-auto object-contain" />
              </div>
              <p className="text-[11px] text-slate-600 pt-1 leading-relaxed max-w-sm break-words">
                Paikgacha Zero Point, Paikgacha, Khulna-9280, Bangladesh
                <br />
                <strong>Direct Hotline / WhatsApp:</strong> +880 1614-261129
                <br />
                <strong>Email:</strong> paikgachaonlineshopping@gmail.com | <strong>Web:</strong>{' '}
                paikgachaonlineshopping.vercel.app
              </p>
            </div>

            {/* Invoice Meta details */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 sm:p-4 w-full sm:w-auto sm:min-w-[220px] text-left sm:text-right space-y-1 print:bg-transparent print:border-slate-300">
              <div className="inline-block px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-extrabold text-[11px] uppercase tracking-wider mb-1">
                Tax Invoice / Receipt
              </div>
              <div className="text-xs">
                <span className="text-slate-500">Invoice No:</span>{' '}
                <strong className="font-mono text-slate-950">INV-{order.orderId.replace('POS-', '')}</strong>
              </div>
              <div className="text-xs">
                <span className="text-slate-500">Order ID:</span>{' '}
                <strong className="font-mono text-emerald-700">{order.orderId}</strong>
              </div>
              <div className="text-xs">
                <span className="text-slate-500">Date & Time:</span>{' '}
                <strong className="text-slate-900">{order.createdAt}</strong>
              </div>
              <div className="text-xs pt-1">
                <span className="text-slate-500">Status:</span>{' '}
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700 text-xs">
                  <CheckCircle2 className="w-3 h-3" />
                  {order.status}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Customer & Delivery Address Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Customer Information */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 print:bg-transparent print:border-slate-300">
              <h4 className="font-bold text-slate-900 uppercase tracking-wide text-[10px] text-emerald-800 border-b border-slate-200 pb-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                <span>Billed To & Customer Info (ক্রেতার তথ্য)</span>
              </h4>
              <div className="space-y-1 pt-1">
                <p className="font-black text-slate-900 text-sm">{order.customerName}</p>
                <p className="flex items-center gap-1.5 text-slate-700">
                  <Phone className="w-3 h-3 text-slate-400" />
                  <strong className="font-mono">{order.phone}</strong>
                </p>
                {order.email && (
                  <p className="flex items-center gap-1.5 text-slate-600">
                    <Mail className="w-3 h-3 text-slate-400" />
                    <span>{order.email}</span>
                  </p>
                )}
                <p className="text-slate-600">
                  <span className="font-semibold">Union/Area:</span> {order.unionArea}
                </p>
              </div>
            </div>

            {/* Shipping & Payment Meta */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 print:bg-transparent print:border-slate-300">
              <h4 className="font-bold text-slate-900 uppercase tracking-wide text-[10px] text-emerald-800 border-b border-slate-200 pb-1 flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-emerald-700" />
                <span>Shipping & Payment Details</span>
              </h4>
              <div className="space-y-1 pt-1">
                <p className="text-slate-800">
                  <span className="font-semibold text-slate-500">Delivery Address:</span>{' '}
                  <span className="font-medium text-slate-900">{order.address}</span>
                </p>
                <p className="text-slate-800">
                  <span className="font-semibold text-slate-500">Courier / Method:</span>{' '}
                  <strong className="text-emerald-800">{courierService}</strong>
                </p>
                <p className="text-slate-800">
                  <span className="font-semibold text-slate-500">Payment Mode:</span>{' '}
                  <span className="font-medium">{getPaymentMethodLabel(order.paymentMethod)}</span>
                </p>
              </div>
            </div>
          </div>

          {/* 3. Itemized Product Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-2xl print:overflow-visible print:border-slate-300">
            <table className="w-full min-w-[520px] text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/90 text-slate-800 uppercase tracking-wider font-extrabold text-[10px] border-b border-slate-200 print:bg-slate-200/60">
                  <th className="py-2.5 px-3.5 w-10 text-center">#</th>
                  <th className="py-2.5 px-3.5">Item Description</th>
                  <th className="py-2.5 px-3.5 text-center">Variation / Unit</th>
                  <th className="py-2.5 px-3.5 text-right">Unit Price</th>
                  <th className="py-2.5 px-3.5 text-center w-14">Qty</th>
                  <th className="py-2.5 px-3.5 text-right">Total (BDT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 print:divide-slate-200">
                {order.items.map((item, index) => (
                  <tr key={`${item.product.id}-${index}`} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3.5 text-center text-slate-400 font-mono">
                      {index + 1}
                    </td>
                    <td className="py-2.5 px-3.5">
                      <p className="font-bold text-slate-900">{item.product.title}</p>
                      <p className="text-[10px] text-slate-500 font-normal">
                        Category: {item.product.category.toUpperCase()} • Code: {item.product.id}
                      </p>
                    </td>
                    <td className="py-2.5 px-3.5 text-center text-slate-600">
                      {item.selectedOption || item.product.unit || 'Standard'}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-medium text-slate-700">
                      ৳{getCartItemUnitPrice(item)}
                    </td>
                    <td className="py-2.5 px-3.5 text-center font-bold text-slate-900">
                      {item.quantity}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-bold text-slate-950">
                      ৳{getCartItemUnitPrice(item) * item.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 4. Financial Calculations & Summary Box */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pt-2">
            {/* Note & Policy */}
            <div className="max-w-xs space-y-2 text-[11px] text-slate-500">
              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100 text-emerald-950 space-y-1 print:border-slate-200">
                <p className="font-bold text-emerald-900 text-xs flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Paikgacha Shopping Guarantee</span>
                </p>
                <p className="text-[10px] leading-relaxed">
                  Thank you for supporting our local Paikgacha marketplace! Please check your Sundarbans honey, Dublar Char shutki, spices, and coastal organic items upon delivery. For returns or support, call our helpline within 24 hours.
                </p>
              </div>
            </div>

            {/* Calculations Breakdown Table */}
            <div className="w-full sm:w-72 space-y-1.5 text-xs text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200 print:bg-transparent print:border-slate-300">
              <div className="flex justify-between">
                <span>Items Subtotal:</span>
                <span className="font-semibold text-slate-900">৳{order.subtotal}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Special Discount:</span>
                  <span>-৳{order.discount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Charge:</span>
                <span className="font-semibold text-slate-900">৳{order.deliveryFee}</span>
              </div>
              <div className="pt-2 border-t-2 border-slate-300 flex justify-between items-baseline font-black text-slate-950">
                <span className="text-sm">Grand Total (সর্বমোট):</span>
                <span className="text-lg text-emerald-800">৳{order.total}</span>
              </div>
              <p className="text-[10px] text-slate-500 text-right font-medium">
                (Inclusive of all local packing & delivery taxes)
              </p>
            </div>
          </div>

          {/* 5. Stamp / Signature & Footer */}
          <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-end gap-6 text-xs text-slate-500">
            <div className="flex items-center gap-3">
              <img
                src={MSI_VERTEX_LOGO}
                alt="MSI VERTEX"
                className="h-12 w-auto object-contain p-1 bg-white border border-slate-200 rounded-lg"
                loading="eager"
              />
              <div className="space-y-0.5">
                <p className="font-bold text-slate-800 text-xs">Paikgacha Online Shopping</p>
                <p className="text-[10px]">Serving all 10 Unions of Paikgacha Upazila & Khulna District</p>
                <p className="text-[10px] font-bold text-slate-700">
                  Managed & Operated by <span className="text-slate-900">MSI VERTEX</span> <span className="text-amber-600 font-semibold">(Identity • Vision • Victory)</span>
                </p>
                <p className="text-[9px] text-slate-400">System Generated Invoice • Valid without physical signature</p>
              </div>
            </div>

            {/* Authorized Signature Block */}
            <div className="text-center w-48 space-y-1">
              <div className="w-full border-b border-slate-400 pb-1">
                <span className="font-mono text-[10px] text-emerald-800 font-bold">
                  [Verified & Dispatched - POS Hub]
                </span>
              </div>
              <p className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                Authorized Signature
              </p>
            </div>
          </div>

        </div>
        </div>

        {/* Modal Bottom Close bar for screen view */}
        <div className="px-3.5 py-3 sm:p-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5 shrink-0 print:hidden">
          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 min-w-0">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="break-words">Paikgacha Online Shopping • Official Computerized Receipt</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              id="bottom-download-pdf-btn"
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer disabled:opacity-60"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Generating PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </>
              )}
            </button>
            <button
              onClick={handlePrint}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span>Print Invoice</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

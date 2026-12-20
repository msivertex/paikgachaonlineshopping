import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Truck,
  ArrowLeft,
  ShoppingBag,
  ExternalLink,
  ShieldCheck,
  Printer,
  Download,
  Sparkles,
  Smartphone,
  Info,
  Clock,
  Home,
  FileText,
} from 'lucide-react';
import { CartItem, OrderDetails, UserProfile } from '../types';
import { PAIKGACHA_UNIONS } from '../data/products';
import { InvoiceModal } from './InvoiceModal';
import { downloadInvoicePdf } from '../utils/pdfGenerator';
import { getCartItemUnitPrice } from '../utils/pricing';
import {
  extractEmailJsErrorDetails,
  isValidEmailAddress,
  sendOrderConfirmationEmail,
} from '../utils/emailjsService';
import { generatePosOrderId } from '../utils/firestoreOrders';
import { handleProductImageError, resolveProductImageUrl } from '../utils/productImages';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBackToCart?: () => void;
  items: CartItem[];
  discount: number;
  deliveryFee: number;
  user?: UserProfile | null;
  onOpenAuth?: () => void;
  onOpenMyOrders?: () => void;
  onOrderPlaced: (order: OrderDetails) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onBackToCart,
  items,
  discount,
  deliveryFee,
  user,
  onOpenAuth,
  onOpenMyOrders,
  onOrderPlaced,
}) => {
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [districtThana, setDistrictThana] = useState(user?.districtThana || 'Paikgacha, Khulna');
  const [unionArea, setUnionArea] = useState(user?.unionArea || PAIKGACHA_UNIONS[0]);
  const [address, setAddress] = useState(user?.address || '');
  const [courierService, setCourierService] = useState('POS Express Home Delivery (পাইকগাছা নিজস্ব রাইডার)');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bkash' | 'nagad' | 'rocket'>('cod');
  
  // bKash / Mobile banking fields
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [completedOrder, setCompletedOrder] = useState<OrderDetails | null>(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  // Strictly isolate checkout form fields to the active customer account (or reset cleanly for Guest Checkout)
  useEffect(() => {
    if (user) {
      setCustomerName(user.name || '');
      setPhone(user.phone || '');
      setEmail(user.email || '');
      setAddress(user.address || '');
      setUnionArea(user.unionArea || PAIKGACHA_UNIONS[0]);
      if (user.districtThana) {
        setDistrictThana(user.districtThana);
      }
    } else {
      setCustomerName('');
      setPhone('');
      setEmail('');
      setAddress('');
      setUnionArea(PAIKGACHA_UNIONS[0]);
      setDistrictThana('Paikgacha, Khulna');
    }
  }, [
    user?.accountKey,
    user?.uid,
    user?.name,
    user?.phone,
    user?.email,
    user?.address,
    user?.unionArea,
    user?.districtThana,
  ]);

  // Keep district selection aligned with deliveryFee chosen in CartDrawer when modal opens
  useEffect(() => {
    if (isOpen) {
      setDistrictThana((current) => {
        if (deliveryFee >= 80 && current.includes('Paikgacha')) {
          return 'Khulna City / Sadar';
        }
        if (deliveryFee <= 40 && !current.includes('Paikgacha')) {
          return 'Paikgacha, Khulna';
        }
        return current;
      });
    }
  }, [isOpen, deliveryFee]);

  useBodyScrollLock(isOpen);

  // Reset confirmation screen cleanly when modal closes
  useEffect(() => {
    if (!isOpen) {
      setCompletedOrder(null);
      setIsInvoiceOpen(false);
    }
  }, [isOpen]);

  // Escape closes checkout only when Invoice modal is not open
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isInvoiceOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isInvoiceOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + getCartItemUnitPrice(item) * item.quantity,
    0
  );
  const effectiveDeliveryFee = items.length === 0 ? 0 : districtThana.includes('Paikgacha') ? 40 : 80;
  const total = Math.max(0, subtotal - discount + effectiveDeliveryFee);

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('Please fill in your Name, Mobile Phone number, and Delivery Address.');
      return;
    }

    setIsSubmitting(true);

    const fullAddress = `${address.trim()}, ${unionArea}, ${districtThana}${deliveryNote.trim() ? ` [Note: ${deliveryNote.trim()}]` : ''}`;

    const newOrder: OrderDetails = {
      orderId: generatePosOrderId(),
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      unionArea,
      address: fullAddress,
      paymentMethod,
      courierService,
      deliveryNote: deliveryNote.trim() || undefined,
      items: [...items],
      subtotal,
      deliveryFee: effectiveDeliveryFee,
      discount,
      total,
      status: 'Confirmed',
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      createdAtIso: new Date().toISOString(),
      customerAccountKey: user?.accountKey,
      customerUid: user?.uid,
    };

    setTimeout(() => {
      setIsSubmitting(false);
      setCompletedOrder(newOrder);
      onOrderPlaced(newOrder);

      if (newOrder.email && isValidEmailAddress(newOrder.email)) {
        setEmailStatus('sending');
        void sendOrderConfirmationEmail({
          email: newOrder.email,
          customerName: newOrder.customerName,
          orderId: newOrder.orderId,
          orderTotal: newOrder.total,
          deliveryAddress: newOrder.address,
        })
          .then((sent) => {
            setEmailStatus(sent ? 'sent' : 'idle');
          })
          .catch((err) => {
            const { status, text } = extractEmailJsErrorDetails(err);
            console.error('[Checkout] Order confirmation email failed:', {
              orderId: newOrder.orderId,
              status,
              text,
            });
            setEmailStatus('failed');
          });
      } else {
        setEmailStatus('idle');
      }
    }, 700);
  };

  const getWhatsAppMessageUrl = (order: OrderDetails) => {
    const itemList = order.items
      .map((i) => {
        const unitPrice = getCartItemUnitPrice(i);
        const variantSuffix = i.selectedOption ? ` [${i.selectedOption}]` : '';
        return `• ${i.product.title}${variantSuffix} (${i.quantity}x) = ৳${unitPrice * i.quantity}`;
      })
      .join('%0A');
    const msg = `*New Order from Paikgacha Online Shopping*%0A%0A*Order ID:* ${order.orderId}%0A*Customer:* ${order.customerName}%0A*Phone:* ${order.phone}%0A*Email:* ${order.email || 'N/A'}%0A*Location:* ${order.unionArea}, ${districtThana}%0A*Courier:* ${order.courierService || courierService}%0A*Address:* ${order.address}%0A*Payment Method:* ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'bKash / Mobile Banking'}%0A%0A*Items Ordered:*%0A${itemList}%0A%0A*Subtotal:* ৳${order.subtotal}%0A*Delivery Fee:* ৳${order.deliveryFee}%0A*Grand Total:* ৳${order.total}%0A%0APlease confirm my Paikgacha delivery schedule. Thank you!`;
    return `https://wa.me/8801614261129?text=${msg}`;
  };

  const handleOpenPrintInvoice = () => {
    setIsInvoiceOpen(true);
  };

  return (
    <>
      <div
        id="checkout-modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label={completedOrder ? 'Order Confirmation' : 'Checkout and Delivery Details'}
        onClick={(e) => {
          if (e.target === e.currentTarget && !isInvoiceOpen) onClose();
        }}
        className="fixed inset-0 z-50 overflow-hidden bg-slate-900/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-4"
      >
        <div
          id="checkout-modal"
          className="relative w-full max-w-2xl max-h-[calc(100dvh-1rem)] sm:max-h-[92dvh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200 border border-slate-100"
        >
          {/* ============================================================ */}
          {/* 1. ORDER SUMMARY CONFIRMATION SCREEN (WHEN ORDER IS PLACED) */}
          {/* ============================================================ */}
          {completedOrder ? (
            <>
              <div className="sticky top-0 z-20 px-3 py-2.5 sm:px-5 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-2 bg-emerald-50/90 shrink-0 print:hidden">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    id="back-checkout-confirm-btn"
                    type="button"
                    onClick={onClose}
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shrink-0"
                    aria-label="Back to store"
                    title="Back to store"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="min-w-0">
                    <h2 className="font-extrabold text-emerald-950 text-sm sm:text-base truncate">
                      Order Confirmed
                    </h2>
                    <p className="text-[11px] text-emerald-700 font-mono font-bold truncate">
                      {completedOrder.orderId}
                    </p>
                  </div>
                </div>
                <button
                  id="close-checkout-confirm-btn"
                  type="button"
                  onClick={onClose}
                  className="min-w-[44px] min-h-[44px] rounded-full bg-white hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shrink-0"
                  aria-label="Close order confirmation"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-8 space-y-6 print:p-2">
              
              {/* Header Success Badge */}
              <div className="text-center space-y-2">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Order Placed Successfully • অর্ডার কনফার্ম হয়েছে</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Thank You for Your Order!
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  We have received your order. Our Paikgacha delivery hub will contact you shortly at <span className="font-semibold text-slate-800">{completedOrder.phone}</span>.
                </p>

                {completedOrder.email && emailStatus !== 'idle' && (
                  <p
                    id="order-email-confirmation-status"
                    className={`text-[11px] font-semibold inline-flex items-center gap-1.5 px-3 py-1 rounded-full border ${
                      emailStatus === 'sent'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : emailStatus === 'sending'
                        ? 'bg-slate-50 border-slate-200 text-slate-600'
                        : 'bg-amber-50 border-amber-200 text-amber-800'
                    }`}
                  >
                    <Mail className="w-3 h-3" />
                    <span>
                      {emailStatus === 'sent'
                        ? `Order confirmation email sent to ${completedOrder.email}`
                        : emailStatus === 'sending'
                        ? `Sending confirmation email to ${completedOrder.email}...`
                        : 'Order saved! Email receipt could not be delivered right now.'}
                    </span>
                  </p>
                )}
              </div>

              {/* Order Confirmation Card */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4 text-xs">
                
                {/* Order ID & Date Header */}
                <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-200 gap-2">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                      Order ID
                    </span>
                    <span className="font-mono font-extrabold text-emerald-700 text-base">
                      {completedOrder.orderId}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                      Order Date & Time
                    </span>
                    <span className="font-semibold text-slate-700 flex items-center gap-1 justify-end">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {completedOrder.createdAt}
                    </span>
                  </div>
                </div>

                {/* Customer & Address Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
                  <div className="space-y-1">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Customer Details</span>
                    <p className="font-bold text-slate-900 text-sm">{completedOrder.customerName}</p>
                    <p className="flex items-center gap-1 text-slate-600">
                      <Phone className="w-3 h-3 text-emerald-600" /> {completedOrder.phone}
                    </p>
                    {completedOrder.email && (
                      <p className="flex items-center gap-1 text-slate-600">
                        <Mail className="w-3 h-3 text-emerald-600" /> {completedOrder.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Delivery & Courier</span>
                    <p className="font-semibold text-slate-800 flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <span>{completedOrder.address}</span>
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Courier: <strong className="text-emerald-800">{completedOrder.courierService || courierService}</strong>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Payment: <strong className="text-slate-800 uppercase">{completedOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'bKash / Mobile Banking'}</strong>
                    </p>
                  </div>
                </div>

                {/* Itemized Order Table */}
                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                    Ordered Items ({completedOrder.items.reduce((s, i) => s + i.quantity, 0)})
                  </span>
                  
                  <div className="divide-y divide-slate-200/60 bg-white rounded-xl p-2.5 border border-slate-200">
                    {completedOrder.items.map((it, idx) => (
                      <div key={idx} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={resolveProductImageUrl(it.product.image, it.product)}
                            alt={it.product.title}
                            referrerPolicy="no-referrer"
                            onError={(e) => handleProductImageError(e, it.product)}
                            className="w-10 h-10 rounded-lg object-cover bg-slate-100 border border-slate-200 flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate text-xs">{it.product.title}</p>
                            <p className="text-[10px] text-slate-500">
                              {it.selectedOption ? `${it.selectedOption} • ` : ''}Qty: {it.quantity} × ৳{getCartItemUnitPrice(it)}
                            </p>
                          </div>
                        </div>
                        <span className="font-extrabold text-slate-900 text-xs">
                          ৳{getCartItemUnitPrice(it) * it.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Financial Calculation Breakdown */}
                <div className="pt-2 border-t border-slate-200 space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-medium text-slate-900">৳{completedOrder.subtotal}</span>
                  </div>
                  {completedOrder.discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Discount Applied</span>
                      <span>-৳{completedOrder.discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery Charge</span>
                    <span className="font-medium text-slate-900">৳{completedOrder.deliveryFee}</span>
                  </div>
                  <div className="flex justify-between font-black text-slate-950 text-sm pt-2 border-t border-slate-200">
                    <span>Total Amount ({completedOrder.paymentMethod.toUpperCase()}):</span>
                    <span className="text-emerald-700 text-base font-extrabold">৳{completedOrder.total}</span>
                  </div>
                </div>

              </div>

              {/* Quick Actions, PDF Download & WhatsApp Instant Dispatch */}
              <div className="flex flex-col sm:flex-row gap-2 justify-center pt-1 print:hidden">
                <a
                  href={getWhatsAppMessageUrl(completedOrder)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-3 px-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition-all active:scale-98 text-center cursor-pointer"
                >
                  <span>Confirm on WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  id="order-summary-download-pdf-btn"
                  type="button"
                  onClick={() => completedOrder && downloadInvoicePdf(completedOrder)}
                  className="py-3 px-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors border border-emerald-300 cursor-pointer shadow-xs active:scale-98"
                  title="Download PDF Invoice directly"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Download PDF</span>
                </button>

                <button
                  id="order-summary-print-invoice-btn"
                  type="button"
                  onClick={handleOpenPrintInvoice}
                  className="py-3 px-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors border border-slate-200 cursor-pointer shadow-xs active:scale-98"
                  title="View / Print Invoice"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-700" />
                  <span>Print</span>
                </button>

                {user && onOpenMyOrders && (
                  <button
                    id="order-summary-track-my-orders-btn"
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenMyOrders();
                    }}
                    className="py-3 px-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs active:scale-98 cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Track in My Orders</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
              </div>
            </>
          ) : (
            /* ============================================================ */
            /* 2. CHECKOUT & DELIVERY DETAILS FORM                          */
            /* ============================================================ */
            <>
              {/* Sticky Modal Header with 44px Back & Close Buttons */}
              <div className="sticky top-0 z-20 px-3 py-2.5 sm:px-5 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    id="back-checkout-modal-btn"
                    type="button"
                    onClick={onBackToCart || onClose}
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shrink-0"
                    aria-label={onBackToCart ? 'Back to Cart' : 'Back to store'}
                    title={onBackToCart ? 'Back to Cart' : 'Back'}
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="w-9 h-9 rounded-2xl bg-emerald-600 text-white hidden sm:flex items-center justify-center shadow-xs shrink-0">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-extrabold text-slate-900 text-sm sm:text-base truncate">
                      Checkout &amp; Delivery Details
                    </h2>
                    <p className="text-[11px] text-slate-500 font-medium truncate">
                      Paikgacha (৳40) • Khulna Region (৳80)
                    </p>
                  </div>
                </div>
                <button
                  id="close-checkout-modal-btn"
                  type="button"
                  onClick={onClose}
                  className="min-w-[44px] min-h-[44px] rounded-full bg-white hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shrink-0"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitOrder} className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-4">
                {/* Guest Checkout vs Saved Account Indicator */}
                {user ? (
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs flex items-center justify-between gap-2">
                    <span className="text-emerald-900 font-semibold break-words">
                      Checking out as <strong>{user.name}</strong> (using your private saved details)
                    </span>
                  </div>
                ) : (
                  <div
                    id="guest-checkout-banner"
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="text-slate-700 font-semibold">
                      Guest Checkout — No login required to order
                    </span>
                    {onOpenAuth && (
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="text-emerald-700 hover:text-emerald-900 font-bold underline underline-offset-2 cursor-pointer"
                      >
                        Sign in for saved address
                      </button>
                    )}
                  </div>
                )}

                {formError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                    {formError}
                  </div>
                )}

                {/* Form Grid */}
                <div className="space-y-3">
                  
                  {/* 1. Customer Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Customer Name (আপনার নাম) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Md. Shariful Islam"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>

                  {/* 2. Phone Number & Email in 2 columns */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Phone Number (মোবাইল নম্বর) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Email Address (ইমেইল) <span className="text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 3. District / Thana and Union Area */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        District & Thana (জেলা / থানা) <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={districtThana}
                        onChange={(e) => setDistrictThana(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
                      >
                        <option value="Paikgacha, Khulna">Paikgacha (পাইকগাছা), Khulna — ৳40</option>
                        <option value="Khulna City / Sadar">Khulna City / Sadar (খুলনা শহর) — ৳80</option>
                        <option value="Khulna District (Koyra / Dumuria)">Khulna District — Koyra / Dumuria — ৳80</option>
                        <option value="Bagerhat District">Bagerhat (বাগেরহাট) — ৳80</option>
                        <option value="Satkhira District">Satkhira (সাতক্ষীরা) — ৳80</option>
                        <option value="Jashore District">Jashore (যশোর) — ৳80</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Union / Area (ইউনিয়ন / এলাকা) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                        <select
                          value={unionArea}
                          onChange={(e) => setUnionArea(e.target.value)}
                          className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
                        >
                          {PAIKGACHA_UNIONS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* 4. Courier & Delivery Service Selection */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Courier & Delivery Service (ডেলিভারি মাধ্যম) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Truck className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <select
                        value={courierService}
                        onChange={(e) => setCourierService(e.target.value)}
                        className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
                      >
                        <option value="POS Express Home Delivery (পাইকগাছা নিজস্ব রাইডার)">
                          POS Express Home Delivery (পাইকগাছা নিজস্ব রাইডার - Same Day / Fast)
                        </option>
                        <option value="Sundarban Courier Service (সুন্দরবন কুরিয়ার)">
                          Sundarban Courier Service (সুন্দরবন কুরিয়ার সার্ভিস)
                        </option>
                        <option value="SA Paribahan (এস এ পরিবহন)">
                          SA Paribahan (এস এ পরিবহন)
                        </option>
                        <option value="Steadfast Courier (স্টেডফাস্ট কুরিয়ার)">
                          Steadfast Courier (স্টেডফাস্ট হোম ডেলিভারি)
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* 5. Full Delivery Address */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Delivery Address (গ্রাম / রোড / বাড়ি / ল্যান্ডমার্ক) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Home className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <textarea
                        rows={2}
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* 6. Delivery Note */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Delivery Note / Special Instructions (ডেলিভারি নোট - ঐচ্ছিক)
                    </label>
                    <input
                      type="text"
                      value={deliveryNote}
                      onChange={(e) => setDeliveryNote(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>

                  {/* 7. Payment Selection Options */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-2">
                      Select Payment Method (পেমেন্ট পদ্ধতি) <span className="text-rose-500">*</span>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* Cash on Delivery */}
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('cod')}
                        className={`p-3 rounded-2xl border text-left transition-all relative cursor-pointer ${
                          paymentMethod === 'cod'
                            ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20 text-emerald-950'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs">Cash on Delivery</span>
                          <Truck className={`w-4 h-4 ${paymentMethod === 'cod' ? 'text-emerald-600' : 'text-slate-400'}`} />
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">
                          ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে টাকা দিন)
                        </p>
                      </button>

                      {/* bKash / Mobile Banking */}
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('bkash')}
                        className={`p-3 rounded-2xl border text-left transition-all relative cursor-pointer ${
                          paymentMethod !== 'cod'
                            ? 'bg-pink-50 border-pink-500 ring-2 ring-pink-500/20 text-pink-950'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs">bKash / Mobile Banking</span>
                          <Smartphone className={`w-4 h-4 ${paymentMethod !== 'cod' ? 'text-pink-600' : 'text-slate-400'}`} />
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">
                          বিকাশ / নগদ / রকেট (Mobile Payment)
                        </p>
                      </button>
                    </div>

                    {/* bKash / Mobile Banking Instruction box */}
                    {paymentMethod !== 'cod' && (
                      <div className="mt-3 p-3.5 bg-pink-50/70 border border-pink-200 rounded-2xl text-xs space-y-2 animate-in fade-in duration-150">
                        <div className="flex items-center gap-1.5 text-pink-900 font-bold text-[11px]">
                          <Info className="w-3.5 h-3.5 text-pink-600" />
                          <span>bKash / Nagad Payment Instructions</span>
                        </div>
                        
                        <p className="text-slate-700 text-[11px] leading-relaxed">
                          Please send the total <strong>৳{total}</strong> to our official merchant/personal number: <strong className="text-pink-700 bg-pink-100/70 px-1.5 py-0.5 rounded font-mono">01614-261129</strong> (Send Money / Payment).
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 mb-0.5">
                              Sender Number (যে নম্বর থেকে পাঠিয়েছেন)
                            </label>
                            <input
                              type="tel"
                              value={senderNumber}
                              onChange={(e) => setSenderNumber(e.target.value)}
                              className="w-full px-2.5 py-1.5 bg-white border border-pink-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-pink-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 mb-0.5">
                              Transaction ID / TrxID (রেফারেন্স বা TrxID)
                            </label>
                            <input
                              type="text"
                              value={trxId}
                              onChange={(e) => setTrxId(e.target.value)}
                              className="w-full px-2.5 py-1.5 bg-white border border-pink-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-pink-500"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                </div>

                {/* Order total card */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal ({items.reduce((c, i) => c + i.quantity, 0)} items)</span>
                    <span className="font-semibold text-slate-800">৳{subtotal}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Coupon Discount</span>
                      <span>-৳{discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600">
                    <span>Delivery Charge ({districtThana})</span>
                    <span className="font-semibold text-slate-800">৳{effectiveDeliveryFee}</span>
                  </div>
                  <div className="flex justify-between text-slate-900 font-extrabold text-sm pt-2 border-t border-slate-200">
                    <span>Grand Total Payable</span>
                    <span className="text-emerald-700 text-base font-black">৳{total}</span>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>Processing Your Order...</span>
                  ) : (
                    <>
                      <span>Confirm & Place Order (৳{total})</span>
                      <CheckCircle2 className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5 pt-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>100% Genuine Quality Guarantee • Direct from Paikgacha Hub</span>
                </div>

              </form>
            </>
          )}
        </div>
      </div>

      {/* Standalone Printable Invoice View Modal */}
      {completedOrder && (
        <InvoiceModal
          isOpen={isInvoiceOpen}
          onClose={() => setIsInvoiceOpen(false)}
          order={completedOrder}
          autoPrint={true}
        />
      )}
    </>
  );
};

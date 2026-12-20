import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  ArrowLeft,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Tag,
  Check,
  Truck,
  ShieldCheck,
  Package,
  LogIn,
} from 'lucide-react';
import { CartItem, OrderDetails, UserProfile } from '../types';
import { getCartItemUnitPrice } from '../utils/pricing';
import { handleProductImageError, resolveProductImageUrl } from '../utils/productImages';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { filterOrdersForCustomer } from '../utils/customerAccounts';
import { CustomerOrdersPanel } from './CustomerOrdersPanel';
import { CustomerOrderDetailModal } from './CustomerOrderDetailModal';
import { InvoiceModal } from './InvoiceModal';

export type CartDrawerTab = 'cart' | 'orders';

interface CartDrawerProps {
  isOpen: boolean;
  initialTab?: CartDrawerTab;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number, selectedOption?: string) => void;
  onRemoveItem: (productId: string, selectedOption?: string) => void;
  onProceedToCheckout: (appliedDiscount: number, deliveryFee: number) => void;
  user: UserProfile | null;
  orders: OrderDetails[];
  ordersSyncState?: 'connecting' | 'live' | 'local' | 'error';
  onOpenAuth: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  initialTab = 'cart',
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  user,
  orders,
  ordersSyncState = 'local',
  onOpenAuth,
}) => {
  const [activeTab, setActiveTab] = useState<CartDrawerTab>(initialTab);
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [deliveryArea, setDeliveryArea] = useState<'paikgacha' | 'khulna'>('paikgacha');
  const [selectedDetailOrderId, setSelectedDetailOrderId] = useState<string | null>(null);
  const [selectedInvoiceOrderId, setSelectedInvoiceOrderId] = useState<string | null>(null);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    } else {
      setSelectedDetailOrderId(null);
      setSelectedInvoiceOrderId(null);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !selectedDetailOrderId && !selectedInvoiceOrderId) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, selectedDetailOrderId, selectedInvoiceOrderId]);

  // Enforce strict per-account separation for customer orders
  const ownOrders = useMemo(() => {
    if (!user) return [];
    return filterOrdersForCustomer(orders, user);
  }, [orders, user]);

  const selectedDetailOrder = useMemo(
    () => ownOrders.find((o) => o.orderId === selectedDetailOrderId) || null,
    [ownOrders, selectedDetailOrderId]
  );

  const selectedInvoiceOrder = useMemo(
    () => ownOrders.find((o) => o.orderId === selectedInvoiceOrderId) || null,
    [ownOrders, selectedInvoiceOrderId]
  );

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + getCartItemUnitPrice(item) * item.quantity,
    0
  );

  const deliveryFee = items.length === 0 ? 0 : deliveryArea === 'paikgacha' ? 40 : 80;
  const discountAmount = promoApplied ? Math.round(subtotal * 0.1) : 0; // 10% off
  const grandTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'PAIKGACHA10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoError('Invalid code. Try "PAIKGACHA10" for 10% discount.');
    }
  };

  return (
    <div
      id="cart-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={activeTab === 'cart' ? 'Shopping Cart' : 'My Orders'}
      onClick={(e) => {
        if (e.target === e.currentTarget && !selectedDetailOrderId && !selectedInvoiceOrderId) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200"
    >
      <div
        id="cart-drawer"
        className="w-full max-w-md bg-white h-[100dvh] max-h-[100dvh] shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-300"
      >
        {/* Sticky Header with 44px Back & Close Buttons + Clear Cart vs Orders Switcher */}
        <div className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="px-3 py-2.5 sm:px-5 sm:py-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                id="back-cart-btn"
                type="button"
                onClick={onClose}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shrink-0"
                aria-label="Back to store"
                title="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 hidden sm:flex items-center justify-center shrink-0">
                {activeTab === 'cart' ? (
                  <ShoppingBag className="w-4 h-4" />
                ) : (
                  <Package className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <h2 className="font-extrabold text-slate-900 text-sm sm:text-base truncate">
                  {activeTab === 'cart' ? 'Shopping Cart' : 'My Orders'}
                </h2>
                <p className="text-[11px] text-slate-500 font-medium truncate">
                  {activeTab === 'cart'
                    ? `${items.length} item${items.length !== 1 ? 's' : ''} added to cart`
                    : user
                    ? `${ownOrders.length} placed order${ownOrders.length !== 1 ? 's' : ''}`
                    : 'Sign in to view placed orders'}
                </p>
              </div>
            </div>
            <button
              id="close-cart-btn"
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="min-w-[44px] min-h-[44px] rounded-full bg-white hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Clearly Distinct Segmented Tabs: Cart (Add to Cart) vs Orders (Placed Orders) */}
          <div className="px-3 sm:px-5 pb-3">
            <div
              role="tablist"
              aria-label="Cart and Orders sections"
              className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-200/80 border border-slate-200"
            >
              <button
                id="drawer-tab-cart"
                role="tab"
                type="button"
                aria-selected={activeTab === 'cart'}
                onClick={() => setActiveTab('cart')}
                className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'cart'
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                <span>Cart</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-black tabular-nums ${
                    activeTab === 'cart'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-300/80 text-slate-700'
                  }`}
                >
                  {items.length}
                </span>
              </button>

              <button
                id="drawer-tab-orders"
                role="tab"
                type="button"
                aria-selected={activeTab === 'orders'}
                onClick={() => setActiveTab('orders')}
                className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'orders'
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Package className="w-3.5 h-3.5 shrink-0" />
                <span>Orders</span>
                {user && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-black tabular-nums ${
                      activeTab === 'orders'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-300/80 text-slate-700'
                    }`}
                  >
                    {ownOrders.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Section 1: Shopping Cart (Add to Cart items) */}
        {activeTab === 'cart' ? (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 sm:p-4 space-y-3 divide-y divide-slate-100">
              {items.length === 0 ? (
                <div className="text-center py-14 px-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-400 flex items-center justify-center mx-auto mb-3">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800">Your cart is empty</h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 leading-relaxed">
                    Explore our Sundarbans honey (সুন্দরবন মধু), Dublar Char shutki (দুবলার চরের শুঁটকি), coastal spices &amp; oil, Golpata &amp; palm sweets (গোলপাতা গুড়), and eco crafts (হোগলা পাটি) to add items.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2.5 bg-emerald-600 text-white rounded-full text-xs font-bold hover:bg-emerald-700 transition-colors shadow-xs cursor-pointer"
                    >
                      Start Shopping
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-full text-xs font-bold hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      View Placed Orders
                    </button>
                  </div>
                </div>
              ) : (
                items.map((item, index) => {
                  const itemKey = `${item.product.id}-${item.selectedOption || 'default'}-${index}`;
                  return (
                    <div
                      key={itemKey}
                      className="pt-3 first:pt-0 flex gap-3 items-start group"
                    >
                      {/* Product Thumbnail */}
                      <img
                        src={resolveProductImageUrl(item.product.image, item.product)}
                        alt={item.product.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => handleProductImageError(e, item.product)}
                        className="w-16 h-16 rounded-xl object-cover bg-slate-100 border border-slate-200 flex-shrink-0"
                      />

                      {/* Info & Quantity controls */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-xs font-bold text-slate-900 break-words leading-snug">
                            {item.product.title}
                          </h4>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.product.id, item.selectedOption)}
                            className="text-slate-400 hover:text-rose-600 transition-colors p-1.5 shrink-0 cursor-pointer"
                            title="Remove item"
                            aria-label={`Remove ${item.product.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {item.selectedOption && (
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium inline-block mt-0.5">
                            {item.selectedOption}
                          </span>
                        )}

                        <div className="flex items-center justify-between mt-2">
                          <div className="text-xs font-black text-emerald-700">
                            ৳{getCartItemUnitPrice(item) * item.quantity}
                            <span className="text-[10px] text-slate-400 font-normal ml-1">
                              (৳{getCartItemUnitPrice(item)} each)
                            </span>
                          </div>

                          {/* Quantity Selector */}
                          <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(
                                  item.product.id,
                                  Math.max(1, item.quantity - 1),
                                  item.selectedOption
                                )
                              }
                              className="px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-bold text-slate-800">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(
                                  item.product.id,
                                  item.quantity + 1,
                                  item.selectedOption
                                )
                              }
                              className="px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Cart Footer & Calculations (never covers scrollable items) */}
            {items.length > 0 && (
              <div className="p-3.5 sm:p-4 bg-slate-50 border-t border-slate-200 space-y-3 shrink-0">
                {/* Promo code area */}
                <div className="space-y-1">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => {
                          setPromoCode(e.target.value);
                          setPromoError('');
                        }}
                        placeholder="Coupon code (e.g. PAIKGACHA10)"
                        disabled={promoApplied}
                        className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs uppercase font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-100"
                      />
                    </div>
                    {promoApplied ? (
                      <span className="px-3 py-1.5 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> 10% OFF
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                  {promoError && (
                    <p className="text-[11px] text-rose-500 font-medium">{promoError}</p>
                  )}
                </div>

                {/* Delivery Destination Toggle */}
                <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                  <div className="text-[11px] font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                    <Truck className="w-3 h-3 text-emerald-600" />
                    Delivery Area (Khulna Region):
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setDeliveryArea('paikgacha')}
                      className={`py-1.5 px-2 rounded-lg font-semibold border text-center transition-all cursor-pointer ${
                        deliveryArea === 'paikgacha'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-400'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      Paikgacha (৳40)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryArea('khulna')}
                      className={`py-1.5 px-2 rounded-lg font-semibold border text-center transition-all cursor-pointer ${
                        deliveryArea === 'khulna'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-400'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      Khulna City / Region (৳80)
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1.5">
                    ৳80 covers Khulna City, Khulna, Bagerhat, Satkhira &amp; Jashore districts.
                  </p>
                </div>

                {/* Bill Summary */}
                <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-bold text-slate-900">৳{subtotal}</span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Promo Discount (10%)</span>
                      <span>-৳{discountAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery Charge</span>
                    <span className="font-bold text-slate-900">৳{deliveryFee}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-slate-950 pt-1.5 border-t border-slate-200">
                    <span>Grand Total</span>
                    <span className="text-emerald-700 text-base">৳{grandTotal}</span>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  id="proceed-checkout-btn"
                  type="button"
                  onClick={() => onProceedToCheckout(discountAmount, deliveryFee)}
                  className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-98 cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Cash on Delivery &amp; bKash Accepted</span>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Section 2: Placed Orders (Strictly Per-Account Separated, Guest Sign-In Prompt) */
          <div
            id="cart-drawer-orders-section"
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 sm:p-4"
          >
            {!user ? (
              <div
                id="drawer-orders-guest-prompt"
                className="text-center py-12 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-3"
              >
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                  <Package className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Sign in to View &amp; Track Your Orders
                  </h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                    আপনার অর্ডার তালিকা, লাইভ ডেলিভারি ট্র্যাকিং এবং পিডিএফ ভাউচার দেখতে অনুগ্রহ করে সাইন ইন করুন। Each customer&apos;s orders are kept strictly private to their account.
                  </p>
                </div>
                <button
                  id="drawer-orders-signin-btn"
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth();
                  }}
                  className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In / Register</span>
                </button>
              </div>
            ) : (
              <CustomerOrdersPanel
                orders={ownOrders}
                user={user}
                syncState={ordersSyncState}
                onSelectOrder={(orderId) => setSelectedDetailOrderId(orderId)}
                onViewInvoice={(order) => setSelectedInvoiceOrderId(order.orderId)}
                onContinueShopping={onClose}
              />
            )}
          </div>
        )}
      </div>

      {/* Order Detail & Live Tracking Modal (returns cleanly to Orders tab on close) */}
      <CustomerOrderDetailModal
        order={selectedDetailOrder}
        isLiveTracking={Boolean(user?.authProvider === 'google' && ordersSyncState === 'live')}
        onClose={() => setSelectedDetailOrderId(null)}
        onViewInvoice={(order) => setSelectedInvoiceOrderId(order.orderId)}
      />

      {/* Invoice / PDF Voucher Preview Modal */}
      {selectedInvoiceOrder && (
        <InvoiceModal
          order={selectedInvoiceOrder}
          isOpen={Boolean(selectedInvoiceOrder)}
          onClose={() => setSelectedInvoiceOrderId(null)}
        />
      )}
    </div>
  );
};

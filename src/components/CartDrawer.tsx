import React, { useEffect, useState } from 'react';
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
} from 'lucide-react';
import { CartItem } from '../types';
import { getCartItemUnitPrice } from '../utils/pricing';
import { handleProductImageError, resolveProductImageUrl } from '../utils/productImages';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number, selectedOption?: string) => void;
  onRemoveItem: (productId: string, selectedOption?: string) => void;
  onProceedToCheckout: (appliedDiscount: number, deliveryFee: number) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [deliveryArea, setDeliveryArea] = useState<'paikgacha' | 'khulna'>('paikgacha');

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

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
      aria-label="Shopping Cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200"
    >
      <div
        id="cart-drawer"
        className="w-full max-w-md bg-white h-[100dvh] max-h-[100dvh] shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-300"
      >
        {/* Sticky Header with 44px Back & Close Buttons */}
        <div className="sticky top-0 z-20 px-3 py-2.5 sm:px-5 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50 shrink-0">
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
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base truncate">
                Shopping Cart
              </h2>
              <p className="text-[11px] text-slate-500 font-medium truncate">
                {items.length} unique item{items.length !== 1 ? 's' : ''} in cart
              </p>
            </div>
          </div>
          <button
            id="close-cart-btn"
            type="button"
            onClick={onClose}
            aria-label="Close shopping cart"
            className="min-w-[44px] min-h-[44px] rounded-full bg-white hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 sm:p-4 space-y-3 divide-y divide-slate-100">
          {items.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-400 flex items-center justify-center mx-auto mb-3">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-800">Your cart is empty</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                Explore our Sundarbans honey (সুন্দরবন মধু), Dublar Char shutki (দুবলার চরের শুঁটকি), coastal spices &amp; oil, Golpata &amp; palm sweets (গোলপাতা গুড়), and eco crafts (হোগলা পাটি) to add items.
              </p>
              <button
                onClick={onClose}
                className="mt-5 px-5 py-2.5 bg-emerald-600 text-white rounded-full text-xs font-bold hover:bg-emerald-700 transition-colors shadow-xs"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            items.map((item, index) => {
              const itemKey = `${item.product.id}-${item.selectedOption || 'default'}-${index}`;
              return (
                <div
                  key={itemKey}
                  className="pt-3 flex gap-3 items-start group"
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
                          onClick={() =>
                            onUpdateQuantity(item.product.id, Math.max(1, item.quantity - 1), item.selectedOption)
                          }
                          className="px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-200 transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-bold text-slate-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.quantity + 1, item.selectedOption)
                          }
                          className="px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-200 transition-colors"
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

        {/* Footer & Calculations (never covers scrollable items) */}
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
                    onClick={handleApplyPromo}
                    className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors"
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
                  onClick={() => setDeliveryArea('paikgacha')}
                  className={`py-1.5 px-2 rounded-lg font-semibold border text-center transition-all ${
                    deliveryArea === 'paikgacha'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-400'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  Paikgacha (৳40)
                </button>
                <button
                  onClick={() => setDeliveryArea('khulna')}
                  className={`py-1.5 px-2 rounded-lg font-semibold border text-center transition-all ${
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
              onClick={() => onProceedToCheckout(discountAmount, deliveryFee)}
              className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-98"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Cash on Delivery & bKash Accepted</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

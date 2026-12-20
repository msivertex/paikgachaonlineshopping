import React, { useEffect, useState } from 'react';
import {
  X,
  ArrowLeft,
  Heart,
  ShoppingCart,
  Trash2,
  ShieldCheck,
  LogIn,
  ArrowRight,
  CheckCircle2,
  Package,
} from 'lucide-react';
import { Product, UserProfile } from '../types';
import { handleProductImageError, resolveProductImageUrl } from '../utils/productImages';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface WishlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  user: UserProfile | null;
  mergedNoticeCount?: number;
  onDismissMergedNotice?: () => void;
  onRemoveItem: (productId: string) => void;
  onClearWishlist: () => void;
  onMoveToCart: (product: Product) => void;
  onMoveAllToCart: () => void;
  onQuickViewProduct: (product: Product) => void;
  onOpenAuth: () => void;
  onOpenCart: () => void;
}

export const WishlistModal: React.FC<WishlistModalProps> = ({
  isOpen,
  onClose,
  products,
  user,
  mergedNoticeCount = 0,
  onDismissMergedNotice,
  onRemoveItem,
  onClearWishlist,
  onMoveToCart,
  onMoveAllToCart,
  onQuickViewProduct,
  onOpenAuth,
  onOpenCart,
}) => {
  const [movedMessage, setMovedMessage] = useState<string | null>(null);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) {
      setMovedMessage(null);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const inStockProducts = products.filter((p) => p.inStock && (p.stockCount ?? 1) > 0);
  const estimatedTotal = products.reduce((sum, p) => sum + p.price, 0);

  const handleMoveSingle = (product: Product) => {
    onMoveToCart(product);
    setMovedMessage(`"${product.title}" moved to cart.`);
  };

  const handleMoveAll = () => {
    if (inStockProducts.length === 0) return;
    const count = inStockProducts.length;
    onMoveAllToCart();
    setMovedMessage(`${count} item${count > 1 ? 's' : ''} moved to cart.`);
  };

  return (
    <div
      id="wishlist-modal-backdrop"
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full w-full sm:w-auto flex justify-end sm:pl-6 pointer-events-none">
        <div
          id="wishlist-drawer"
          className="w-full max-w-md bg-white shadow-2xl flex flex-col h-[100dvh] max-h-[100dvh] border-l border-slate-200 overflow-hidden pointer-events-auto animate-in slide-in-from-right duration-250"
        >
          {/* Sticky Header with 44px Back & Close Buttons */}
          <div className="sticky top-0 z-20 px-3 py-2.5 sm:px-5 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-2 bg-gradient-to-r from-rose-50/70 via-white to-emerald-50/50 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <button
                id="back-wishlist-modal-btn"
                type="button"
                onClick={onClose}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label="Back to store"
                title="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="w-9 h-9 rounded-2xl bg-rose-600 text-white hidden sm:flex items-center justify-center shadow-xs flex-shrink-0">
                <Heart className="w-4.5 h-4.5 fill-white" />
              </div>
              <div className="min-w-0">
                <h2
                  id="wishlist-modal-title"
                  className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-1.5 flex-wrap"
                >
                  <span>My Wishlist</span>
                  <span
                    id="wishlist-modal-count"
                    className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-black"
                  >
                    {products.length}
                  </span>
                </h2>
                <p className="text-[11px] text-slate-500 font-medium truncate">
                  পছন্দের তালিকা • Paikgacha Online Shopping
                </p>
              </div>
            </div>

            <button
              id="close-wishlist-modal-btn"
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] rounded-full bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Close wishlist"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Account Isolation / Guest Sync Status Bar */}
          <div className="px-4 sm:px-5 py-2.5 border-b border-slate-100 bg-slate-50/80">
            {user ? (
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-1.5 text-emerald-800 font-semibold min-w-0">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                  <span className="truncate">
                    Private Wishlist: <strong>{user.name}</strong>
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold flex-shrink-0">
                  {user.authProvider === 'google' ? 'Cloud Synced' : 'Account Saved'}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-600 font-medium">
                  Guest wishlist — sign in to save &amp; merge to your account
                </span>
                <button
                  id="wishlist-signin-sync-btn"
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] transition-colors flex-shrink-0 cursor-pointer"
                >
                  <LogIn className="w-3 h-3" />
                  <span>Sign In</span>
                </button>
              </div>
            )}
          </div>

          {/* Notices (Guest Merge or Moved to Cart) */}
          {(mergedNoticeCount > 0 || movedMessage) && (
            <div className="px-4 sm:px-5 pt-3 space-y-2">
              {mergedNoticeCount > 0 && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>
                      {mergedNoticeCount} guest item{mergedNoticeCount > 1 ? 's' : ''} merged into your
                      account wishlist.
                    </span>
                  </span>
                  {onDismissMergedNotice && (
                    <button
                      type="button"
                      onClick={onDismissMergedNotice}
                      className="text-emerald-700 hover:text-emerald-900 p-0.5 cursor-pointer"
                      aria-label="Dismiss notice"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              {movedMessage && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">{movedMessage}</span>
                  </span>
                  <button
                    id="wishlist-view-cart-after-move-btn"
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCart();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold flex-shrink-0 cursor-pointer"
                  >
                    View Cart
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Body: Saved Items or Empty State */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 sm:p-5 space-y-3">
            {products.length === 0 ? (
              <div
                id="wishlist-empty-state"
                className="h-full min-h-[300px] flex flex-col items-center justify-center text-center px-4 py-10"
              >
                <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center mb-4">
                  <Heart className="w-8 h-8 text-rose-400" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Your wishlist is empty
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                  আপনার পছন্দের তালিকায় এখনও কোনো পণ্য নেই। Tap the heart icon on any Sundarbans
                  honey, shutki, Chui Jhal, or coastal specialty to save it here.
                </p>
                <button
                  id="wishlist-explore-btn"
                  type="button"
                  onClick={() => {
                    onClose();
                    document
                      .getElementById('products-section')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-5 px-5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <span>Explore Coastal Products</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              products.map((product) => {
                const isAvailable = product.inStock && (product.stockCount ?? 1) > 0;
                return (
                  <div
                    key={product.id}
                    id={`wishlist-item-${product.id}`}
                    className="p-3 rounded-2xl border border-slate-200 bg-white hover:border-emerald-300 transition-colors flex gap-3 shadow-2xs"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onQuickViewProduct(product);
                      }}
                      className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-100 cursor-pointer"
                      aria-label={`View ${product.title}`}
                    >
                      <img
                        src={resolveProductImageUrl(product.image, product)}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => handleProductImageError(e, product)}
                        className="w-full h-full object-cover"
                      />
                    </button>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onQuickViewProduct(product);
                            }}
                            className="text-left text-xs sm:text-sm font-bold text-slate-900 hover:text-emerald-800 line-clamp-2 leading-snug cursor-pointer"
                          >
                            {product.title}
                          </button>

                          <button
                            id={`wishlist-remove-${product.id}`}
                            type="button"
                            onClick={() => onRemoveItem(product.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors flex-shrink-0 cursor-pointer"
                            title="Remove from Wishlist"
                            aria-label={`Remove ${product.title} from wishlist`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {product.banglaTitle}
                        </p>

                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm font-black text-emerald-800">
                            ৳{product.price}
                          </span>
                          {product.originalPrice && product.originalPrice > product.price && (
                            <span className="text-[11px] text-slate-400 line-through">
                              ৳{product.originalPrice}
                            </span>
                          )}
                          <span className="text-[10px] text-slate-400">· {product.unit}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-slate-100">
                        <span
                          className={`text-[10px] font-bold inline-flex items-center gap-1 ${
                            isAvailable ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          <Package className="w-3 h-3" />
                          {isAvailable ? 'In Stock' : 'Out of Stock'}
                        </span>

                        <button
                          id={`wishlist-move-to-cart-${product.id}`}
                          type="button"
                          disabled={!isAvailable}
                          onClick={() => handleMoveSingle(product)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-500 text-white text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Move to Cart</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Actions */}
          {products.length > 0 && (
            <div className="p-3.5 sm:p-5 border-t border-slate-200 bg-slate-50 space-y-3 shrink-0">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600">
                  Saved Items ({products.length})
                </span>
                <span className="font-black text-slate-900 text-sm">৳{estimatedTotal}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="wishlist-move-all-to-cart-btn"
                  type="button"
                  disabled={inStockProducts.length === 0}
                  onClick={handleMoveAll}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Move All to Cart ({inStockProducts.length})</span>
                </button>

                <button
                  id="wishlist-clear-btn"
                  type="button"
                  onClick={onClearWishlist}
                  className="py-2.5 px-3.5 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-200 text-xs font-bold transition-colors cursor-pointer"
                  title="Clear all saved items"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

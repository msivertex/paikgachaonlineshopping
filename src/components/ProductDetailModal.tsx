import React, { useState, useEffect, useMemo, useRef } from 'react';
import type { User as FirebaseAuthUser } from 'firebase/auth';
import {
  X,
  ArrowLeft,
  Star,
  ShoppingCart,
  Check,
  Truck,
  ShieldCheck,
  Sparkles,
  MapPin,
  Clock,
  Package,
  CheckCircle2,
  PhoneCall,
  Leaf,
  Heart,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Share2,
  Link2,
  MessageCircle,
  Maximize2,
} from 'lucide-react';
import {
  OrderDetails,
  Product,
  ProductReview,
  ProductReviewAggregate,
  UserProfile,
} from '../types';
import { getOptionPrice } from '../utils/pricing';
import {
  handleProductImageError,
  resolveProductGalleryUrls,
  resolveProductImageUrl,
} from '../utils/productImages';
import {
  buildProductSharePayload,
  copyTextToClipboard,
  getRelatedProducts,
} from '../utils/productDetailHelpers';
import { ProductReviewsSection } from './ProductReviewsSection';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface ProductDetailModalProps {
  product: Product | null;
  allProducts?: Product[];
  onClose: () => void;
  onSelectProduct?: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number, selectedOption?: string) => void;
  onBuyNow: (product: Product, quantity: number, selectedOption?: string) => void;
  isWishlisted?: boolean;
  wishlistIds?: string[];
  onToggleWishlist?: (product: Product) => void;
  reviewAggregates?: Record<string, ProductReviewAggregate>;
  firebaseUser?: FirebaseAuthUser | null;
  user?: UserProfile | null;
  customerOrders?: OrderDetails[];
  initialProductReviews?: ProductReview[];
  onOpenAuth?: () => void;
  onReviewsUpdated?: () => void;
}

const LIGHTBOX_ZOOM_STEPS = [
  { scale: 1, className: 'scale-100' },
  { scale: 1.75, className: 'scale-[1.75]' },
  { scale: 2.5, className: 'scale-[2.5]' },
] as const;

type MagnifyOriginClass =
  | 'origin-top-left'
  | 'origin-top'
  | 'origin-top-right'
  | 'origin-left'
  | 'origin-center'
  | 'origin-right'
  | 'origin-bottom-left'
  | 'origin-bottom'
  | 'origin-bottom-right';

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  allProducts = [],
  onClose,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
  isWishlisted = false,
  wishlistIds = [],
  onToggleWishlist,
  reviewAggregates = {},
  firebaseUser = null,
  user = null,
  customerOrders = [],
  initialProductReviews,
  onOpenAuth,
  onReviewsUpdated,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedOption, setSelectedOption] = useState<string>(''); const [selectedColor, setSelectedColor] = useState<string>('');
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [isAdded, setIsAdded] = useState(false);
  const [localLiveAggregate, setLocalLiveAggregate] = useState<ProductReviewAggregate | null>(null);

  // Hover magnify (desktop) & Lightbox zoom state
  const [isHoverMagnify, setIsHoverMagnify] = useState(false);
  const [hoverOriginClass, setHoverOriginClass] = useState<MagnifyOriginClass>('origin-center');
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxZoomIdx, setLightboxZoomIdx] = useState(0);

  // Share product state
  const [isShareHighlighted, setIsShareHighlighted] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  // Related card quick-add feedback
  const [relatedAddedId, setRelatedAddedId] = useState<string | null>(null);

  const modalScrollRef = useRef<HTMLDivElement>(null);
  const shareBarRef = useRef<HTMLDivElement>(null);

  useBodyScrollLock(Boolean(product));

  const galleryImages = useMemo(
    () => (product ? resolveProductGalleryUrls(product.gallery, product.image, product) : []),
    [product]
  );

  const relatedProducts = useMemo(
    () => (product ? getRelatedProducts(product, allProducts, 6) : []),
    [product, allProducts]
  );

  // Reset modal view cleanly whenever the opened product changes
  useEffect(() => {
    if (product) {
      setQuantity(1);
      setSelectedOption(product.weightOrSizeOptions?.[0] || ''); setSelectedColor(product.colorOptions?.[0]?.name || '');
      setActiveImageIndex(0);
      setIsAdded(false);
      setIsHoverMagnify(false);
      setIsLightboxOpen(false);
      setLightboxZoomIdx(0);
      setLinkCopied(false);
      setIsShareHighlighted(false);
      setLocalLiveAggregate(null);
      modalScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [product?.id]);

  // Keyboard navigation: Escape closes lightbox or modal; Left/Right switches gallery images
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isLightboxOpen) {
          e.preventDefault();
          setIsLightboxOpen(false);
          setLightboxZoomIdx(0);
        } else {
          onClose();
        }
      } else if (galleryImages.length > 1 && e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
      } else if (galleryImages.length > 1 && e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, isLightboxOpen, galleryImages.length, onClose]);

  if (!product) return null;

  const safeImageIndex =
    galleryImages.length > 0 ? Math.min(activeImageIndex, galleryImages.length - 1) : 0;
  const displayImage = resolveProductImageUrl(
    (product.colorOptions?.find((c) => c.name === selectedColor)?.image) || galleryImages[safeImageIndex] || product.image,
    product
  );
  const hasMultipleImages = galleryImages.length > 1;
  const currentZoomStep = LIGHTBOX_ZOOM_STEPS[lightboxZoomIdx] ?? LIGHTBOX_ZOOM_STEPS[0];
  const currentZoomScale = currentZoomStep.scale;

  const activeOption = selectedOption || product.weightOrSizeOptions?.[0] || '';
  const activePrice = getOptionPrice(product, activeOption);
  const isDefaultOption =
    !product.weightOrSizeOptions?.length || activeOption === product.weightOrSizeOptions[0];
  const showOriginalPrice = Boolean(
    isDefaultOption && product.originalPrice && product.originalPrice > activePrice
  );

  const sharePayload = buildProductSharePayload(product, activePrice);

  const handlePrevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!hasMultipleImages) return;
    setActiveImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const handleNextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!hasMultipleImages) return;
    setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const handleOpenLightbox = () => {
    setIsHoverMagnify(false);
    setLightboxZoomIdx(0);
    setIsLightboxOpen(true);
  };

  const handleMouseMoveMagnify = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;
    const col = xPct < 0.33 ? 'left' : xPct > 0.66 ? 'right' : 'center';
    const row = yPct < 0.33 ? 'top' : yPct > 0.66 ? 'bottom' : 'center';
    if (row === 'center' && col === 'center') {
      setHoverOriginClass('origin-center');
    } else if (row === 'center') {
      setHoverOriginClass(`origin-${col}` as MagnifyOriginClass);
    } else if (col === 'center') {
      setHoverOriginClass(`origin-${row}` as MagnifyOriginClass);
    } else {
      setHoverOriginClass(`origin-${row}-${col}` as MagnifyOriginClass);
    }
  };

  const handleCopyProductLink = async () => {
    const copied = await copyTextToClipboard(sharePayload.url);
    if (copied) {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    }
  };

  const handleShareButtonClick = () => {
    setIsShareHighlighted(true);
    shareBarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => setIsShareHighlighted(false), 1800);
  };

  const handleAddToCart = () => {
    onAddToCart(product, quantity, [activeOption, selectedColor ? 'Color: ' + selectedColor : ''].filter(Boolean).join(' · ') || undefined);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleBuyNow = () => {
    onBuyNow(product, quantity, [activeOption, selectedColor ? 'Color: ' + selectedColor : ''].filter(Boolean).join(' · ') || undefined);
  };

  const handleRelatedQuickOrder = (relatedProd: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(relatedProd, 1);
    setRelatedAddedId(relatedProd.id);
    setTimeout(() => {
      setRelatedAddedId((curr) => (curr === relatedProd.id ? null : curr));
    }, 1300);
  };

  return (
    <div
      id="product-detail-modal-backdrop"
      className="fixed inset-0 z-50 overflow-hidden bg-slate-900/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLightboxOpen) onClose();
      }}
    >
      <div
        id="product-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-label={product.title}
        className="relative w-full max-w-4xl max-h-[calc(100dvh-1rem)] sm:max-h-[92dvh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-slate-100 flex flex-col"
      >
        {/* Sticky Top Header Bar — always-reachable 44px Back & Close Buttons */}
        <div className="sticky top-0 z-30 px-3 py-2.5 sm:px-5 sm:py-3 border-b border-slate-100 bg-white/95 backdrop-blur-xs flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              id="back-product-modal"
              type="button"
              onClick={onClose}
              aria-label="Back to catalog"
              title="Back"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                {product.title}
              </p>
              <p className="text-[11px] font-semibold text-emerald-700 truncate">
                {product.categoryName} · ৳{activePrice}
              </p>
            </div>
          </div>

          <button
            id="close-product-modal"
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="min-w-[44px] min-h-[44px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div ref={modalScrollRef} className="overflow-y-auto overscroll-contain flex-1 min-h-0">
          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* LEFT: Product Gallery with Thumbnails, Arrows, Counter, Hover Magnify & Lightbox Zoom */}
            <div className="bg-slate-50 border-b md:border-b-0 md:border-r border-slate-100 p-4 sm:p-5 flex flex-col gap-3">
              <div
                id="product-gallery-stage"
                onClick={handleOpenLightbox}
                onMouseEnter={() => setIsHoverMagnify(true)}
                onMouseLeave={() => setIsHoverMagnify(false)}
                onMouseMove={handleMouseMoveMagnify}
                className="relative rounded-2xl bg-slate-100 h-72 sm:h-80 md:h-[390px] overflow-hidden cursor-zoom-in group border border-slate-200/80"
              >
                <img
                  id="product-detail-main-image"
                  src={displayImage}
                  alt={product.title}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  onError={(e) => handleProductImageError(e, product)}
                  className={`w-full h-full object-cover block transition-transform duration-200 ease-out ${
                    isHoverMagnify ? `md:scale-[1.75] ${hoverOriginClass}` : 'scale-100 origin-center'
                  }`}
                />

                {/* Top-Left Origin Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
                  <span className="bg-emerald-800/95 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md flex items-center gap-1.5 border border-emerald-600">
                    <Leaf className="w-3 h-3 text-emerald-300" />
                    <span>{['garments','shoes','bags','sunglasses-accessories','electronics'].includes(product.category) ? 'Premium Quality' : 'Southern Frontier Organic'}</span>
                  </span>
                  <span className="bg-slate-900/85 backdrop-blur-xs text-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1 border border-white/10">
                    <ShieldCheck className="w-3 h-3 text-amber-400" />
                    <span>{['garments','shoes','bags','sunglasses-accessories','electronics'].includes(product.category) ? (product.originLabel || 'Made in Bangladesh') : 'POS Guaranteed Coastal Origin'}</span>
                  </span>
                </div>

                {/* Top-Right Image Counter (shown only when multiple gallery images exist) */}
                {hasMultipleImages && (
                  <span
                    id="gallery-image-counter"
                    className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/80 text-white text-[11px] font-extrabold tabular-nums backdrop-blur-xs border border-white/15 pointer-events-none"
                  >
                    {safeImageIndex + 1} / {galleryImages.length}
                  </span>
                )}

                {/* Prev / Next Gallery Arrows (multi-image only) */}
                {hasMultipleImages && (
                  <>
                    <button
                      id="gallery-prev-btn"
                      type="button"
                      onClick={handlePrevImage}
                      onMouseEnter={() => setIsHoverMagnify(false)}
                      aria-label="Previous product image"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 hover:bg-emerald-700 text-slate-800 hover:text-white flex items-center justify-center shadow-md border border-slate-200 transition-colors cursor-pointer z-10"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      id="gallery-next-btn"
                      type="button"
                      onClick={handleNextImage}
                      onMouseEnter={() => setIsHoverMagnify(false)}
                      aria-label="Next product image"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 hover:bg-emerald-700 text-slate-800 hover:text-white flex items-center justify-center shadow-md border border-slate-200 transition-colors cursor-pointer z-10"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Bottom Overlay: Feature Badge + Click-to-Zoom Button */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent p-3 flex items-end justify-between gap-2">
                  {product.featureBadge ? (
                    <div className="text-emerald-300 text-xs font-bold flex items-center gap-1.5 min-w-0 pointer-events-none">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                      <span className="truncate">{product.featureBadge}</span>
                    </div>
                  ) : (
                    <span />
                  )}

                  <button
                    id="gallery-zoom-open-btn"
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenLightbox();
                    }}
                    onMouseEnter={() => setIsHoverMagnify(false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 hover:bg-amber-400 text-slate-900 text-[11px] font-bold shadow-md transition-colors cursor-pointer flex-shrink-0"
                    aria-label="Open enlarged image zoom view"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>Zoom</span>
                  </button>
                </div>
              </div>

              {/* Clickable Thumbnail Strip (ONLY shown when product has >1 de-duplicated gallery images) */}
              {hasMultipleImages && (
                <div
                  id="product-gallery-thumbnails"
                  className="flex items-center gap-2 overflow-x-auto pb-1"
                  role="tablist"
                  aria-label="Product gallery thumbnails"
                >
                  {galleryImages.map((imgUrl, idx) => {
                    const isSelected = idx === safeImageIndex;
                    return (
                      <button
                        key={`${imgUrl}-${idx}`}
                        id={`gallery-thumb-${idx}`}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveImageIndex(idx)}
                        aria-label={`View image ${idx + 1} of ${galleryImages.length}`}
                        className={`w-16 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all cursor-pointer bg-white ${
                          isSelected
                            ? 'border-emerald-700 ring-2 ring-emerald-200 scale-[1.02]'
                            : 'border-slate-200 opacity-75 hover:opacity-100 hover:border-emerald-400'
                        }`}
                      >
                        <img
                          src={resolveProductImageUrl(imgUrl, product)}
                          alt={`${product.title} thumbnail ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          onError={(e) => handleProductImageError(e, product)}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Frontier Specs Card placed cleanly under gallery on desktop */}
              <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800">{['garments','shoes','bags','sunglasses-accessories','electronics'].includes(product.category) ? 'Origin: ' : 'Harvest Origin: '} </span>
                    <span className="text-slate-600">{product.origin}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800">{product.category === 'electronics' ? 'Warranty: ' : ['garments','shoes','bags','sunglasses-accessories'].includes(product.category) ? 'Material: ' : 'Shelf Life: '} </span>
                    <span className="text-slate-600">{product.shelfLife}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Package className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800">Packaging Type: </span>
                    <span className="text-slate-600">{product.packaging}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Truck className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800">Transport &amp; Shipping: </span>
                    <span className="text-slate-600">{product.shippingSpecs}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Product Details, Pricing, Wishlist, Share & Order Actions */}
            <div className="p-4 sm:p-6 md:p-7 flex flex-col justify-between">
              <div className="space-y-4">
                {/* Category & Unit Header */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-emerald-800 mb-1">
                    <span className="bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/70">
                      {product.categoryName}
                    </span>
                    <span className="text-slate-400 font-medium">{product.unit}</span>
                  </div>

                  {/* Title & Bangla Title */}
                  <h2 className="text-lg sm:text-2xl font-black text-slate-900 leading-tight mt-1 break-words">
                    {product.title}
                  </h2>
                  <p className="text-xs sm:text-sm font-semibold text-emerald-800 mt-1 break-words">
                    {product.banglaTitle}
                  </p>

                  {/* Dynamic Feature Pills */}
                  {product.featurePills && product.featurePills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {product.featurePills.map((pill, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[11px] font-semibold border border-emerald-100"
                        >
                          {pill}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Real Customer Review Summary (zero fake/seeded counts) */}
                  {(() => {
                    const effectiveAgg = localLiveAggregate || reviewAggregates[product.id] || null;
                    return (
                      <div className="flex items-center gap-2 mt-2.5">
                        {effectiveAgg && effectiveAgg.reviewCount > 0 ? (
                          <button
                            type="button"
                            onClick={() =>
                              document
                                .getElementById('product-reviews-section')
                                ?.scrollIntoView({ behavior: 'smooth' })
                            }
                            className="inline-flex items-center gap-1.5 hover:underline cursor-pointer"
                          >
                            <div className="flex items-center text-amber-400">
                              <Star className="w-4 h-4 fill-amber-400" />
                            </div>
                            <span className="text-xs font-bold text-slate-800">
                              {effectiveAgg.averageRating.toFixed(1)}
                            </span>
                            <span className="text-xs text-slate-500">
                              ({effectiveAgg.reviewCount}{' '}
                              {effectiveAgg.reviewCount === 1
                                ? 'verified review'
                                : 'verified reviews'}
                              )
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              document
                                .getElementById('product-reviews-section')
                                ?.scrollIntoView({ behavior: 'smooth' })
                            }
                            className="text-xs font-semibold text-slate-500 hover:text-emerald-700 cursor-pointer"
                          >
                            No reviews yet
                          </button>
                        )}
                      </div>
                    );
                  })()}
                </div>

                {/* Price, Savings, Wishlist & Share Trigger */}
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 flex-wrap">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-2xl font-black text-slate-900">৳{activePrice}</span>
                    {showOriginalPrice && product.originalPrice && (
                      <span className="text-sm text-slate-400 line-through">
                        ৳{product.originalPrice}
                      </span>
                    )}
                    {showOriginalPrice && product.originalPrice && (
                      <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                        Save ৳{product.originalPrice - activePrice}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {onToggleWishlist && (
                      <button
                        id="modal-wishlist-toggle-btn"
                        type="button"
                        onClick={() => onToggleWishlist(product)}
                        aria-pressed={isWishlisted}
                        aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all active:scale-95 cursor-pointer flex-shrink-0 ${
                          isWishlisted
                            ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-rose-300 hover:text-rose-600'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isWishlisted ? 'fill-rose-600 text-rose-600' : ''
                          }`}
                        />
                        <span>{isWishlisted ? 'Saved' : 'Wishlist'}</span>
                      </button>
                    )}

                    <button
                      id="modal-share-toggle-btn"
                      type="button"
                      onClick={handleShareButtonClick}
                      aria-label="Share this product"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-700 hover:bg-emerald-50/50 transition-all cursor-pointer flex-shrink-0"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {product.description}
                </p>

                {product.colorOptions && product.colorOptions.length > 0 && (<div className="space-y-2"><p className="text-xs font-extrabold text-slate-800">Choose Color: <span className="text-emerald-700">{selectedColor}</span></p><div className="flex flex-wrap gap-2">{product.colorOptions.map((c) => (<button key={c.name} type="button" onClick={() => setSelectedColor(c.name)} title={c.name} className={`flex items-center gap-2 rounded-xl border-2 p-1.5 pr-3 text-xs font-bold ${selectedColor === c.name ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-white text-slate-700'}`}><img src={c.image} alt={c.name} className="h-10 w-10 rounded-lg object-cover" /><span className="h-4 w-4 rounded-full border border-slate-300" style={{ backgroundColor: c.hex }} />{c.name}</button>))}</div></div>)}{/* Weight or Size Options */}
                {product.weightOrSizeOptions && product.weightOrSizeOptions.length > 0 && (
                  <div>
                    <div className="text-xs font-bold text-slate-800 mb-2">
                      {['garments','shoes'].includes(product.category) ? 'Choose Size:' : ['bags','sunglasses-accessories','electronics'].includes(product.category) ? 'Choose Option:' : 'Choose Pack Size / Weight Variant:'}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.weightOrSizeOptions.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedOption(opt)}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                            selectedOption === opt
                              ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Features bullets */}
                {product.features && product.features.length > 0 && (
                  <div className="bg-emerald-50/50 p-3.5 rounded-2xl border border-emerald-100">
                    <div className="text-xs font-bold text-emerald-900 mb-1.5 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Purity &amp; Harvesting Highlights</span>
                    </div>
                    <ul className="text-xs text-slate-700 space-y-1.5">
                      {product.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Quantity, Action Buttons & Share Product Bar */}
              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-700">Quantity:</span>
                    <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-3 py-1.5 text-sm font-bold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-3 py-1.5 text-xs font-bold text-slate-900">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity(quantity + 1)}
                        className="px-3 py-1.5 text-sm font-bold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[11px] text-slate-400">Total Price</div>
                    <div id="modal-total-price" className="text-base font-black text-emerald-800">
                      ৳{activePrice * quantity}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    id="modal-add-cart-btn"
                    type="button"
                    onClick={handleAddToCart}
                    className={`py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer ${
                      isAdded
                        ? 'bg-emerald-900 text-white'
                        : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Added to Cart!</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4 text-emerald-700" />
                        <span>Add to Cart</span>
                      </>
                    )}
                  </button>

                  <button
                    id="modal-buy-now-btn"
                    type="button"
                    onClick={handleBuyNow}
                    className="py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
                  >
                    <span>Order Now (COD)</span>
                  </button>
                </div>

                {/* Share Product Bar: Copy Link (?product=<id>), WhatsApp, Facebook */}
                <div
                  ref={shareBarRef}
                  id="product-share-bar"
                  className={`p-3 rounded-2xl border transition-all ${
                    isShareHighlighted
                      ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-200'
                      : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-extrabold text-slate-700 flex items-center gap-1.5">
                      <Share2 className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Share This Product</span>
                    </span>
                    {linkCopied && (
                      <span
                        id="share-copied-feedback"
                        role="status"
                        className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full"
                      >
                        <Check className="w-3 h-3" />
                        <span>Link copied</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      id="share-copy-link-btn"
                      type="button"
                      onClick={() => void handleCopyProductLink()}
                      className={`py-2 px-2.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                        linkCopied
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white hover:bg-emerald-50 text-slate-800 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      {linkCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Link copied</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>

                    <a
                      id="share-whatsapp-link"
                      href={sharePayload.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-2.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 bg-[#25D366]/15 hover:bg-[#25D366]/25 text-emerald-900 border border-[#25D366]/40 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      id="share-facebook-link"
                      href={sharePayload.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-2.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-blue-900 border border-[#1877F2]/30 transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5 text-blue-700" />
                      <span>Facebook</span>
                    </a>
                  </div>
                </div>

                {/* Direct call assistance */}
                <div className="text-center pt-0.5">
                  <a
                    href="tel:+8801614261129"
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-emerald-700"
                  >
                    <PhoneCall className="w-3 h-3 text-emerald-600" />
                    <span>POS Customer Hotline: +880 1614-261129</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* VERIFIED CUSTOMER REVIEWS SECTION */}
          <ProductReviewsSection
            product={product}
            firebaseUser={firebaseUser}
            user={user}
            customerOrders={customerOrders}
            initialReviews={initialProductReviews}
            onOpenAuth={onOpenAuth}
            onReviewsUpdated={(visibleList) => {
              if (visibleList.length > 0) {
                const avg =
                  Math.round(
                    (visibleList.reduce((sum, r) => sum + r.rating, 0) / visibleList.length) * 10
                  ) / 10;
                setLocalLiveAggregate({
                  averageRating: avg,
                  reviewCount: visibleList.length,
                });
              } else {
                setLocalLiveAggregate(null);
              }
              onReviewsUpdated?.();
            }}
          />

          {/* RELATED PRODUCTS ("You May Also Like") — Real Same-Category Products Only */}
          {relatedProducts.length > 0 && (
            <section
              id="related-products-section"
              aria-label="Related Products"
              className="p-5 sm:p-6 bg-slate-50/90 border-t border-slate-200/80 space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Related Products · You May Also Like
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    More authentic items from {product.categoryName}
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                  {relatedProducts.length} items
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {relatedProducts.map((rel) => {
                  const isRelWishlisted = wishlistIds.includes(rel.id);
                  const isRelAdded = relatedAddedId === rel.id;
                  return (
                    <div
                      key={rel.id}
                      id={`related-product-card-${rel.id}`}
                      onClick={() => onSelectProduct?.(rel)}
                      className="group bg-white rounded-2xl border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between cursor-pointer"
                    >
                      <div className="relative h-28 sm:h-32 bg-slate-100 overflow-hidden">
                        <img
                          src={resolveProductImageUrl(rel.image, rel)}
                          alt={rel.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => handleProductImageError(e, rel)}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {onToggleWishlist && (
                          <button
                            id={`related-wishlist-btn-${rel.id}`}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleWishlist(rel);
                            }}
                            aria-pressed={isRelWishlisted}
                            aria-label={
                              isRelWishlisted
                                ? `Remove ${rel.title} from wishlist`
                                : `Add ${rel.title} to wishlist`
                            }
                            className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-sm border transition-all cursor-pointer ${
                              isRelWishlisted
                                ? 'bg-rose-600 text-white border-rose-500'
                                : 'bg-white/95 text-slate-600 border-white hover:text-rose-600'
                            }`}
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${isRelWishlisted ? 'fill-white' : ''}`}
                            />
                          </button>
                        )}
                      </div>

                      <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-emerald-800">
                            {rel.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 line-clamp-1">
                            {rel.banglaTitle}
                          </p>
                          {(() => {
                            const relAgg = reviewAggregates[rel.id];
                            return relAgg && relAgg.reviewCount > 0 ? (
                              <div className="flex items-center gap-1 mt-1">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                <span className="text-[11px] font-bold text-slate-700">
                                  {relAgg.averageRating.toFixed(1)}
                                </span>
                                <span className="text-[10px] text-slate-500">
                                  ({relAgg.reviewCount})
                                </span>
                              </div>
                            ) : (
                              <p className="text-[10px] text-slate-400 mt-1">No reviews yet</p>
                            );
                          })()}
                        </div>

                        <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-slate-100">
                          <div className="min-w-0">
                            <span className="text-xs sm:text-sm font-black text-slate-900">
                              ৳{rel.price}
                            </span>
                            {rel.originalPrice && rel.originalPrice > rel.price && (
                              <span className="text-[10px] text-slate-400 line-through ml-1">
                                ৳{rel.originalPrice}
                              </span>
                            )}
                          </div>
                          <button
                            id={`related-order-btn-${rel.id}`}
                            type="button"
                            onClick={(e) => handleRelatedQuickOrder(rel, e)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer shrink-0 ${
                              isRelAdded
                                ? 'bg-emerald-900 text-white'
                                : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                            }`}
                          >
                            {isRelAdded ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="w-3 h-3" />
                                <span>Order</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* ENLARGED LIGHTBOX WITH ZOOM IN / ZOOM OUT & NAVIGATION */}
      {isLightboxOpen && (
        <div
          id="product-gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${product.title} enlarged image viewer`}
          className="fixed inset-0 z-[60] h-[100dvh] bg-slate-950/95 backdrop-blur-sm flex flex-col items-center justify-between overflow-hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsLightboxOpen(false);
              setLightboxZoomIdx(0);
            }
          }}
        >
          {/* Sticky Lightbox Top Bar with 44px Back & Close Buttons */}
          <div className="sticky top-0 z-20 w-full bg-slate-950/90 border-b border-white/10 px-3 py-2.5 sm:px-6 sm:py-3.5 shrink-0">
            <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <button
                  id="lightbox-back-btn"
                  type="button"
                  onClick={() => {
                    setIsLightboxOpen(false);
                    setLightboxZoomIdx(0);
                  }}
                  aria-label="Back to product details"
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold truncate">{product.title}</p>
                  {hasMultipleImages && (
                    <p id="lightbox-counter" className="text-[11px] text-slate-300 font-mono">
                      Image {safeImageIndex + 1} of {galleryImages.length}
                    </p>
                  )}
                </div>
              </div>

              <button
                id="lightbox-close-btn"
                type="button"
                onClick={() => {
                  setIsLightboxOpen(false);
                  setLightboxZoomIdx(0);
                }}
                aria-label="Close zoom lightbox"
                className="min-w-[44px] min-h-[44px] rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Lightbox Image Viewport */}
          <div className="relative flex-1 min-h-0 w-full max-w-5xl flex items-center justify-center overflow-auto p-3 sm:p-6">
            {hasMultipleImages && (
              <button
                id="lightbox-prev-btn"
                type="button"
                onClick={handlePrevImage}
                aria-label="Previous image"
                className="fixed left-2 sm:left-8 top-1/2 -translate-y-1/2 z-10 min-w-[44px] min-h-[44px] rounded-full bg-slate-900/75 hover:bg-emerald-600 text-white border border-white/20 flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <img
              id="lightbox-active-image"
              src={displayImage}
              alt={`${product.title} enlarged view`}
              referrerPolicy="no-referrer"
              onError={(e) => handleProductImageError(e, product)}
              onClick={() =>
                setLightboxZoomIdx((prev) => (prev + 1) % LIGHTBOX_ZOOM_STEPS.length)
              }
              className={`max-h-[58dvh] sm:max-h-[68dvh] max-w-full rounded-2xl object-contain transition-transform duration-200 cursor-zoom-in select-none shadow-2xl ${currentZoomStep.className}`}
            />

            {hasMultipleImages && (
              <button
                id="lightbox-next-btn"
                type="button"
                onClick={handleNextImage}
                aria-label="Next image"
                className="fixed right-2 sm:right-8 top-1/2 -translate-y-1/2 z-10 min-w-[44px] min-h-[44px] rounded-full bg-slate-900/75 hover:bg-emerald-600 text-white border border-white/20 flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Lightbox Bottom Zoom Controls + Thumbnails */}
          <div className="w-full bg-slate-950/90 border-t border-white/10 px-3 py-2.5 sm:px-6 sm:py-3.5 shrink-0 flex flex-col items-center gap-2.5">
            <div className="flex items-center justify-center gap-2">
              <button
                id="lightbox-zoom-out-btn"
                type="button"
                disabled={lightboxZoomIdx === 0}
                onClick={() => setLightboxZoomIdx((prev) => Math.max(0, prev - 1))}
                aria-label="Zoom out"
                className="min-w-[44px] min-h-[44px] rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-40 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span
                id="lightbox-zoom-level"
                className="px-3 py-1.5 rounded-full bg-white/10 text-xs font-mono font-bold text-amber-300 tabular-nums"
              >
                {Math.round(currentZoomScale * 100)}%
              </span>
              <button
                id="lightbox-zoom-in-btn"
                type="button"
                disabled={lightboxZoomIdx === LIGHTBOX_ZOOM_STEPS.length - 1}
                onClick={() =>
                  setLightboxZoomIdx((prev) =>
                    Math.min(LIGHTBOX_ZOOM_STEPS.length - 1, prev + 1)
                  )
                }
                aria-label="Zoom in"
                className="min-w-[44px] min-h-[44px] rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-40 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {hasMultipleImages ? (
              <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-0.5 no-scrollbar">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`lb-${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => {
                      setActiveImageIndex(idx);
                      setLightboxZoomIdx(0);
                    }}
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all cursor-pointer ${
                      idx === safeImageIndex
                        ? 'border-amber-400 scale-105'
                        : 'border-white/25 opacity-70 hover:opacity-100'
                    }`}
                    aria-label={`Select enlarged image ${idx + 1}`}
                  >
                    <img
                      src={resolveProductImageUrl(imgUrl, product)}
                      alt={`${product.title} preview ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      onError={(e) => handleProductImageError(e, product)}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-slate-400">Tap image or use +/- buttons to zoom</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

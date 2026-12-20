import React, { useState } from 'react';
import {
  X,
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
} from 'lucide-react';
import { Product } from '../types';
import { getOptionPrice } from '../utils/pricing';
import {
  handleProductImageError,
  resolveProductGalleryUrls,
  resolveProductImageUrl,
} from '../utils/productImages';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, selectedOption?: string) => void;
  onBuyNow: (product: Product, quantity: number, selectedOption?: string) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  isWishlisted = false,
  onToggleWishlist,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [activeImage, setActiveImage] = useState<string>('');
  const [isAdded, setIsAdded] = useState(false);

  React.useEffect(() => {
    if (product) {
      setQuantity(1);
      setSelectedOption(product.weightOrSizeOptions?.[0] || '');
      setActiveImage(resolveProductImageUrl(product.image, product));
      setIsAdded(false);
    }
  }, [product]);

  if (!product) return null;

  const galleryImages = resolveProductGalleryUrls(product.gallery, product.image, product);
  const displayImage = resolveProductImageUrl(activeImage || product.image, product);

  const activeOption = selectedOption || product.weightOrSizeOptions?.[0] || '';
  const activePrice = getOptionPrice(product, activeOption);
  const isDefaultOption = !product.weightOrSizeOptions?.length || activeOption === product.weightOrSizeOptions[0];
  const showOriginalPrice = Boolean(isDefaultOption && product.originalPrice && product.originalPrice > activePrice);

  const handleAddToCart = () => {
    onAddToCart(product, quantity, activeOption || undefined);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleBuyNow = () => {
    onBuyNow(product, quantity, activeOption || undefined);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-slate-100">
        {/* Close Button */}
        <button
          id="close-product-modal"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-slate-100/90 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors shadow-xs"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Product Image Section */}
          <div className="relative bg-slate-100 h-64 sm:h-72 md:h-auto md:min-h-[460px] overflow-hidden">
            <img
              id="product-detail-main-image"
              src={displayImage}
              alt={product.title}
              referrerPolicy="no-referrer"
              loading="eager"
              onError={(e) => handleProductImageError(e, product)}
              className="w-full h-full md:absolute md:inset-0 object-cover block"
            />
            {/* Overlay badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              <span className="bg-emerald-800 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md flex items-center gap-1.5 border border-emerald-600">
                <Leaf className="w-3.5 h-3.5 text-emerald-300" />
                <span>Southern Frontier Organic</span>
              </span>
              <span className="bg-slate-900/90 backdrop-blur-xs text-amber-300 text-[11px] font-bold px-3 py-1 rounded-full shadow-sm flex items-center gap-1.5 border border-white/10">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>POS Guaranteed Coastal Origin</span>
              </span>
            </div>

            {/* Bottom ribbon & optional Cloudinary gallery thumbnail strip */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-3.5 space-y-2">
              {galleryImages.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      className={`w-11 h-11 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-all cursor-pointer ${
                        displayImage === imgUrl
                          ? 'border-amber-400 scale-105'
                          : 'border-white/40 opacity-80 hover:opacity-100'
                      }`}
                      aria-label={`View image ${idx + 1}`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.title} view ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        onError={(e) => handleProductImageError(e, product)}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {product.featureBadge && (
                <div className="text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span>{product.featureBadge}</span>
                </div>
              )}
            </div>
          </div>

          {/* Product Details Section */}
          <div className="p-6 md:p-8 flex flex-col justify-between max-h-[85vh] overflow-y-auto">
            <div className="space-y-4">
              {/* Category & Origin Header */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-emerald-800 mb-1">
                  <span className="bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/70">
                    {product.categoryName}
                  </span>
                  <span className="text-slate-400 font-medium">{product.unit}</span>
                </div>

                {/* Title & Bangla Title */}
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                  {product.title}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-emerald-800 mt-1">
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

                {/* Rating */}
                <div className="flex items-center gap-2 mt-2.5">
                  <div className="flex items-center text-amber-400">
                    <Star className="w-4 h-4 fill-amber-400" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">{product.rating}</span>
                  <span className="text-xs text-slate-400">({product.reviewsCount} customer ratings)</span>
                </div>
              </div>

              {/* Price, Savings & Wishlist Heart Toggle */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex items-baseline gap-2.5 flex-wrap">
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
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {product.description}
              </p>

              {/* Frontier Specs Card: Origin, Shelf Life, Packaging, Shipping */}
              <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800">Harvest Origin: </span>
                    <span className="text-slate-600">{product.origin}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800">Shelf Life: </span>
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
                    <span className="font-bold text-slate-800">Transport & Shipping: </span>
                    <span className="text-slate-600">{product.shippingSpecs}</span>
                  </div>
                </div>
              </div>

              {/* Weight or Size Options */}
              {product.weightOrSizeOptions && product.weightOrSizeOptions.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-slate-800 mb-2">
                    Choose Pack Size / Weight Variant:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.weightOrSizeOptions.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setSelectedOption(opt)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all ${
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
              {product.features && (
                <div className="bg-emerald-50/50 p-3.5 rounded-2xl border border-emerald-100">
                  <div className="text-xs font-bold text-emerald-900 mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                    Purity & Harvesting Highlights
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

            {/* Quantity & Action Buttons */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-700">Quantity:</span>
                  <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-1.5 text-sm font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                    >
                      -
                    </button>
                    <span className="px-3 py-1.5 text-xs font-bold text-slate-900">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3 py-1.5 text-sm font-bold text-slate-600 hover:bg-slate-200 transition-colors"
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
                  onClick={handleAddToCart}
                  className={`py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-xs ${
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
                  onClick={handleBuyNow}
                  className="py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                >
                  <span>Order Now (COD)</span>
                </button>
              </div>

              {/* Direct call assistance */}
              <div className="text-center pt-1">
                <a
                  href="tel:+8801614261129"
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-emerald-700"
                >
                  <PhoneCall className="w-3 h-3 text-emerald-600" />
                  <span>Frontier Organic Sourcing Hotline: +880 1614-261129</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

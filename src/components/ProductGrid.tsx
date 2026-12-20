import React, { useState, useMemo } from 'react';
import {
  Star,
  ShoppingCart,
  Eye,
  Check,
  Flame,
  Fish,
  ShieldCheck,
  ArrowUpDown,
  ShoppingBag,
  Sparkles,
  Package,
  Leaf,
  MapPin,
  Pencil,
  Trash2,
  Plus,
  Crown,
  TrendingUp,
  Heart,
} from 'lucide-react';
import { Category, CategoryId, Product, CartItem } from '../types';
import { PRODUCTS, CATEGORIES } from '../data/products';
import { handleProductImageError, resolveProductImageUrl } from '../utils/productImages';

interface ProductGridProps {
  products?: Product[];
  categories?: Category[];
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  searchQuery: string;
  onAddToCart: (product: Product, quantity?: number, selectedOption?: string) => void;
  onQuickView: (product: Product) => void;
  cartItems: CartItem[];
  wishlistIds?: string[];
  onToggleWishlist?: (product: Product) => void;
  isAdminEditMode?: boolean;
  onAdminAddProduct?: () => void;
  onAdminEditProduct?: (product: Product) => void;
  onAdminDeleteProduct?: (product: Product) => void;
  onOpenAdminCenter?: () => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products = PRODUCTS,
  categories = CATEGORIES,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onAddToCart,
  onQuickView,
  cartItems,
  wishlistIds = [],
  onToggleWishlist,
  isAdminEditMode = false,
  onAdminAddProduct,
  onAdminEditProduct,
  onAdminDeleteProduct,
  onOpenAdminCenter,
}) => {
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [filterVacuumOnly, setFilterVacuumOnly] = useState(false);
  const [filterDealsOnly, setFilterDealsOnly] = useState(false);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  // Filter & sort logic
  const filteredProducts = useMemo(() => {
    let list = [...products];

    // Category filter
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.banglaTitle.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.origin.toLowerCase().includes(q) ||
          p.featureBadge?.toLowerCase().includes(q) ||
          p.featurePills?.some((pill) => pill.toLowerCase().includes(q))
      );
    }

    // Vacuum packed filter
    if (filterVacuumOnly) {
      list = list.filter(
        (p) =>
          p.packaging.toLowerCase().includes('vacuum') ||
          p.featurePills?.some((pill) => pill.toLowerCase().includes('vacuum'))
      );
    }

    // Deals toggle
    if (filterDealsOnly) {
      list = list.filter((p) => p.originalPrice && p.originalPrice > p.price);
    }

    // Sorting
    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'featured':
      default:
        list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
        break;
    }

    return list;
  }, [products, selectedCategory, searchQuery, filterVacuumOnly, filterDealsOnly, sortBy]);

  const handleAddWithFeedback = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setAddedProductId(product.id);
    setTimeout(() => {
      setAddedProductId((current) => (current === product.id ? null : current));
    }, 1200);
  };

  const getProductCartCount = (productId: string) => {
    return cartItems
      .filter((ci) => ci.product.id === productId)
      .reduce((sum, ci) => sum + ci.quantity, 0);
  };

  const currentCategoryName =
    selectedCategory === 'all'
      ? 'Southern Frontier Organic Catalog'
      : categories.find((c) => c.id === selectedCategory)?.name || 'Products';

  return (
    <section id="products-section" className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Header & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-700" />
                POS Guaranteed Coastal Origin
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                {filteredProducts.length} items
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              {currentCategoryName}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              100% Non-perishable, transportable organic specialties sourced from Paikgacha, Koyra, Sundarbans & Dublar Char.
            </p>
          </div>

          {/* Filters & Sorting */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Storefront Admin Edit Mode Bar Controls (strictly hidden for normal visitors) */}
            {isAdminEditMode && onAdminAddProduct && (
              <button
                id="storefront-admin-add-product-btn"
                type="button"
                onClick={onAdminAddProduct}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-500 shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Add Product</span>
              </button>
            )}

            {isAdminEditMode && onOpenAdminCenter && (
              <button
                id="storefront-admin-center-btn"
                type="button"
                onClick={onOpenAdminCenter}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700 shadow-xs transition-all cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Command Center</span>
              </button>
            )}

            {/* Vacuum Pack Quick Toggle */}
            <button
              id="filter-vacuum-toggle"
              onClick={() => setFilterVacuumOnly(!filterVacuumOnly)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                filterVacuumOnly
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Vacuum Sealed Only</span>
            </button>

            {/* Discount Deals Quick Toggle */}
            <button
              id="filter-deals-toggle"
              onClick={() => setFilterDealsOnly(!filterDealsOnly)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                filterDealsOnly
                  ? 'bg-amber-500 text-slate-950 font-bold border-amber-500 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-amber-300'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Special Offers</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-full px-3 py-1.5 text-xs text-slate-700">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <label htmlFor="product-sort-select" className="sr-only">Sort products</label>
              <select
                id="product-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent border-none text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured Curations</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 px-4 bg-slate-50 rounded-3xl mt-6 border border-dashed border-slate-200">
            <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No items match your criteria</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
              Try adjusting your search terms or clearing the active filters to see all coastal organic specialties.
            </p>
            <button
              onClick={() => {
                onSelectCategory('all');
                setFilterVacuumOnly(false);
                setFilterDealsOnly(false);
              }}
              className="mt-4 px-5 py-2.5 bg-emerald-700 text-white rounded-full text-xs font-bold hover:bg-emerald-800 transition-colors shadow-sm"
            >
              Explore Full Coastal Catalog
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 mt-6">
            {filteredProducts.map((product) => {
              const inCartCount = getProductCartCount(product.id);
              const isAdded = addedProductId === product.id;
              const isWishlisted = wishlistIds.includes(product.id);
              const discountPercent = product.originalPrice
                ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                : 0;

              return (
                <div
                  key={product.id}
                  id={`product-card-${product.id}`}
                  onClick={() => onQuickView(product)}
                  className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl hover:border-emerald-400 transition-all duration-300 flex flex-col justify-between cursor-pointer"
                >
                  {/* Image Container */}
                  <div className="relative h-52 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={resolveProductImageUrl(product.image, product)}
                      alt={product.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => handleProductImageError(e, product)}
                      className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500"
                    />

                    {/* Top Left Badges Overlay */}
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 items-start max-w-[75%]">
                      {product.isFeatured && (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-800 text-white text-[10px] font-extrabold flex items-center gap-1 shadow-sm">
                          <Leaf className="w-3 h-3 text-emerald-300" />
                          Featured Organic
                        </span>
                      )}
                      {product.isBestSeller && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-extrabold shadow-sm">
                          Best Seller
                        </span>
                      )}
                      {product.isTrending && (
                        <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-extrabold flex items-center gap-1 shadow-sm">
                          <TrendingUp className="w-3 h-3" />
                          Trending
                        </span>
                      )}
                    </div>

                    {/* Top Right: Wishlist Heart + Admin Edit/Delete Icons (Admin Only) + Discount Badge */}
                    <div className="absolute top-2.5 right-2.5 z-20 flex flex-col items-end gap-1.5">
                      <div className="flex items-center gap-1">
                        {onToggleWishlist && (
                          <button
                            id={`wishlist-toggle-${product.id}`}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleWishlist(product);
                            }}
                            aria-label={
                              isWishlisted
                                ? `Remove ${product.title} from wishlist`
                                : `Add ${product.title} to wishlist`
                            }
                            aria-pressed={isWishlisted}
                            title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
                            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md border transition-all active:scale-90 cursor-pointer ${
                              isWishlisted
                                ? 'bg-rose-600 text-white border-rose-500 hover:bg-rose-700'
                                : 'bg-white/95 text-slate-600 border-white/80 hover:text-rose-600 hover:bg-white'
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 transition-transform ${
                                isWishlisted ? 'fill-white scale-105' : ''
                              }`}
                            />
                          </button>
                        )}

                        {isAdminEditMode && (
                          <>
                            {onAdminEditProduct && (
                              <button
                                id={`storefront-edit-product-${product.id}`}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAdminEditProduct(product);
                                }}
                                className="w-7 h-7 rounded-lg bg-slate-950/90 hover:bg-emerald-700 text-white flex items-center justify-center shadow-md border border-white/20 transition-colors cursor-pointer"
                                title={`Edit ${product.title}`}
                                aria-label={`Edit ${product.title}`}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {onAdminDeleteProduct && (
                              <button
                                id={`storefront-delete-product-${product.id}`}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAdminDeleteProduct(product);
                                }}
                                className="w-7 h-7 rounded-lg bg-rose-600/95 hover:bg-rose-700 text-white flex items-center justify-center shadow-md border border-white/20 transition-colors cursor-pointer"
                                title={`Delete ${product.title}`}
                                aria-label={`Delete ${product.title}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        )}
                      </div>

                      {discountPercent > 0 && (
                        <div className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-black shadow-xs">
                          -{discountPercent}%
                        </div>
                      )}
                    </div>

                    {/* Feature Badge Ribbon (Bottom overlay on image) */}
                    {product.featureBadge && (
                      <div className="absolute bottom-0 inset-x-0 bg-slate-950/80 backdrop-blur-xs text-emerald-300 text-[10px] font-bold px-3 py-1 truncate flex items-center gap-1.5 border-t border-white/10">
                        <Sparkles className="w-3 h-3 text-amber-400 flex-shrink-0" />
                        <span className="truncate">{product.featureBadge}</span>
                      </div>
                    )}

                    {/* Quick View Button Hover */}
                    <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickView(product);
                        }}
                        className="pointer-events-auto px-4 py-2 rounded-full bg-white text-slate-900 font-bold text-xs shadow-md hover:bg-emerald-700 hover:text-white transition-colors flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Quick Specs</span>
                      </button>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      {/* Subtitle Branding */}
                      <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800 mb-1">
                        <span className="flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          POS Guaranteed Coastal Origin
                        </span>
                        <span className="text-slate-400 font-medium text-[10px]">{product.unit}</span>
                      </div>

                      {/* Title & Bangla Title */}
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug group-hover:text-emerald-800 transition-colors line-clamp-2 mt-1">
                        {product.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5 font-medium line-clamp-1">
                        {product.banglaTitle}
                      </p>

                      {/* Origin indicator */}
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1.5">
                        <MapPin className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                        <span className="truncate">{product.origin}</span>
                      </div>

                      {/* Dynamic Feature Pills */}
                      {product.featurePills && product.featurePills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {product.featurePills.slice(0, 3).map((pill, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold tracking-tight"
                            >
                              {pill}
                            </span>
                          ))}
                          {product.featurePills.length > 3 && (
                            <span className="px-1.5 py-0.5 rounded-md bg-slate-50 text-slate-400 text-[10px] font-medium">
                              +{product.featurePills.length - 3}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Rating & In-Stock */}
                      <div className="flex items-center gap-1.5 mt-2.5">
                        <div className="flex items-center text-amber-400">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                        </div>
                        <span className="text-xs font-bold text-slate-700">{product.rating}</span>
                        <span className="text-[11px] text-slate-400">({product.reviewsCount})</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-[11px] text-emerald-700 font-semibold">
                          Shelf-Life: {product.shelfLife.split('(')[0].trim()}
                        </span>
                      </div>
                    </div>

                    {/* Price & Add Button */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-lg font-black text-slate-900">৳{product.price}</span>
                          {product.originalPrice && (
                            <span className="text-xs text-slate-400 line-through">
                              ৳{product.originalPrice}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-emerald-700 block font-medium">
                          Easy-to-Ship Pack
                        </span>
                      </div>

                      {/* Add to Cart Button */}
                      <button
                        id={`add-to-cart-btn-${product.id}`}
                        onClick={(e) => handleAddWithFeedback(product, e)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-xs ${
                          isAdded
                            ? 'bg-emerald-900 text-white'
                            : inCartCount > 0
                            ? 'bg-emerald-800 hover:bg-emerald-900 text-white'
                            : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        }`}
                        title="Add to Cart"
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Added!</span>
                          </>
                        ) : inCartCount > 0 ? (
                          <>
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>({inCartCount})</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-3.5 h-3.5" />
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
        )}
      </div>
    </section>
  );
};

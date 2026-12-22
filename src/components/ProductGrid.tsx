import React, { useState, useMemo } from 'react';
import {
  Star,
  ShoppingCart,
  Eye,
  Check,
  Flame,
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
  SlidersHorizontal,
  X,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { Category, CategoryId, Product, CartItem, ProductReviewAggregate } from '../types';
import { PRODUCTS, CATEGORIES } from '../data/products';
import { handleProductImageError, resolveProductImageUrl } from '../utils/productImages';
import {
  CatalogSortOption,
  filterAndSortCatalogProducts,
  getCatalogPriceBounds,
  isProductInStock,
  parsePriceInput,
} from '../utils/catalogSearchFilter';

interface ProductGridProps {
  products?: Product[];
  categories?: Category[];
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  searchQuery: string;
  onSearchChange?: (query: string) => void;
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
  reviewAggregates?: Record<string, ProductReviewAggregate>;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products = PRODUCTS,
  categories = CATEGORIES,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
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
  reviewAggregates = {},
}) => {
  const [sortBy, setSortBy] = useState<CatalogSortOption>('featured');
  const [minPriceInput, setMinPriceInput] = useState<string>('');
  const [maxPriceInput, setMaxPriceInput] = useState<string>('');
  const [filterInStockOnly, setFilterInStockOnly] = useState(false);
  const [filterVacuumOnly, setFilterVacuumOnly] = useState(false);
  const [filterDealsOnly, setFilterDealsOnly] = useState(false);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  const priceBounds = useMemo(() => getCatalogPriceBounds(products), [products]);
  const parsedMinPrice = useMemo(() => parsePriceInput(minPriceInput), [minPriceInput]);
  const parsedMaxPrice = useMemo(() => parsePriceInput(maxPriceInput), [maxPriceInput]);
  const inStockTotalCount = useMemo(
    () => products.filter((p) => isProductInStock(p)).length,
    [products]
  );

  // Filter & sort logic using only real product fields and real visible review aggregates
  const filteredProducts = useMemo(
    () =>
      filterAndSortCatalogProducts(
        products,
        categories,
        {
          selectedCategory,
          searchQuery,
          minPrice: parsedMinPrice,
          maxPrice: parsedMaxPrice,
          inStockOnly: filterInStockOnly,
          vacuumOnly: filterVacuumOnly,
          dealsOnly: filterDealsOnly,
          sortBy,
        },
        reviewAggregates
      ),
    [
      products,
      categories,
      selectedCategory,
      searchQuery,
      parsedMinPrice,
      parsedMaxPrice,
      filterInStockOnly,
      filterVacuumOnly,
      filterDealsOnly,
      sortBy,
      reviewAggregates,
    ]
  );

  const handleResetAllFilters = () => {
    onSelectCategory('all');
    if (onSearchChange) {
      onSearchChange('');
    }
    setMinPriceInput('');
    setMaxPriceInput('');
    setFilterInStockOnly(false);
    setFilterVacuumOnly(false);
    setFilterDealsOnly(false);
    setSortBy('featured');
  };

  const selectedCategoryObj = useMemo(
    () => categories.find((c) => c.id === selectedCategory) || null,
    [categories, selectedCategory]
  );

  const hasPriceFilter = parsedMinPrice !== null || parsedMaxPrice !== null;
  const priceChipLabel = useMemo(() => {
    if (parsedMinPrice !== null && parsedMaxPrice !== null) {
      return `৳${parsedMinPrice.toLocaleString('en-BD')} – ৳${parsedMaxPrice.toLocaleString('en-BD')}`;
    }
    if (parsedMinPrice !== null) {
      return `From ৳${parsedMinPrice.toLocaleString('en-BD')}`;
    }
    if (parsedMaxPrice !== null) {
      return `Up to ৳${parsedMaxPrice.toLocaleString('en-BD')}`;
    }
    return '';
  }, [parsedMinPrice, parsedMaxPrice]);

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    (selectedCategory !== 'all' ? 1 : 0) +
    (hasPriceFilter ? 1 : 0) +
    (filterInStockOnly ? 1 : 0) +
    (filterVacuumOnly ? 1 : 0) +
    (filterDealsOnly ? 1 : 0);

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
        
        {/* Header & Top Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-700" />
                POS Guaranteed Coastal Origin
              </span>
              <span
                id="catalog-result-count"
                className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Showing {filteredProducts.length} of {products.length} products
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              {currentCategoryName}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              100% Non-perishable, transportable organic specialties sourced from Paikgacha, Koyra, Sundarbans & Dublar Char.
            </p>
          </div>

          {/* Admin Quick Controls (strictly hidden for non-admins) + Sort Dropdown */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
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

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-full px-3.5 py-2 text-xs text-slate-700">
              <ArrowUpDown className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <label htmlFor="product-sort-select" className="text-[11px] font-semibold text-slate-500">
                Sort:
              </label>
              <select
                id="product-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as CatalogSortOption)}
                className="bg-transparent border-none text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured Curations</option>
                <option value="popularity">Most Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Reviewed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Interactive Catalog Filter Bar: Category, Price Range (৳), In-Stock, Quick Toggles */}
        <div
          id="catalog-filter-bar"
          className="mt-4 p-3.5 sm:p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-3"
        >
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700" />
              <span>Filters</span>
            </div>

            {/* Category Dropdown */}
            <div className="w-full sm:w-auto flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-2 sm:py-1.5 text-xs min-w-0">
              <label htmlFor="filter-category-select" className="text-[11px] font-semibold text-slate-500 shrink-0">
                Category:
              </label>
              <select
                id="filter-category-select"
                value={selectedCategory}
                onChange={(e) => onSelectCategory(e.target.value as CategoryId)}
                className="flex-1 min-w-0 bg-transparent border-none text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer sm:max-w-[230px]"
              >
                <option value="all">All Categories ({products.length})</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} ({cat.itemCount})
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range Inputs (BDT ৳) */}
            <div className="w-full sm:w-auto flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-2 sm:py-1.5 text-xs min-w-0">
              <span className="text-[11px] font-semibold text-slate-500 shrink-0">Price (৳):</span>
              <label htmlFor="filter-price-min" className="sr-only">
                Minimum price in Taka
              </label>
              <input
                id="filter-price-min"
                type="number"
                inputMode="numeric"
                min={0}
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                placeholder={`Min ${priceBounds.min}`}
                className="flex-1 sm:flex-none w-0 sm:w-20 min-w-0 px-2 py-0.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white"
              />
              <span className="text-slate-400 font-bold shrink-0">–</span>
              <label htmlFor="filter-price-max" className="sr-only">
                Maximum price in Taka
              </label>
              <input
                id="filter-price-max"
                type="number"
                inputMode="numeric"
                min={0}
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                placeholder={`Max ${priceBounds.max}`}
                className="flex-1 sm:flex-none w-0 sm:w-20 min-w-0 px-2 py-0.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>

            {/* In-Stock Only Toggle */}
            <button
              id="filter-instock-toggle"
              type="button"
              aria-pressed={filterInStockOnly}
              onClick={() => setFilterInStockOnly((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                filterInStockOnly
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>In Stock Only ({inStockTotalCount})</span>
            </button>

            {/* Vacuum Pack Quick Toggle */}
            <button
              id="filter-vacuum-toggle"
              type="button"
              aria-pressed={filterVacuumOnly}
              onClick={() => setFilterVacuumOnly((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                filterVacuumOnly
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Vacuum Sealed</span>
            </button>

            {/* Discount Deals Quick Toggle */}
            <button
              id="filter-deals-toggle"
              type="button"
              aria-pressed={filterDealsOnly}
              onClick={() => setFilterDealsOnly((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                filterDealsOnly
                  ? 'bg-amber-500 text-slate-950 font-bold border-amber-500 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-amber-300'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Special Offers</span>
            </button>
          </div>

          {/* Active-Filter Chips + Clear All */}
          {activeFilterCount > 0 && (
            <div
              id="active-filters-bar"
              className="pt-2.5 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-500 mr-1">
                  Active ({activeFilterCount}):
                </span>

                {searchQuery.trim() && (
                  <span
                    id="active-chip-search"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 text-[11px] font-bold border border-emerald-200"
                  >
                    <span>Search: &ldquo;{searchQuery.trim()}&rdquo;</span>
                    {onSearchChange && (
                      <button
                        type="button"
                        onClick={() => onSearchChange('')}
                        aria-label="Remove search filter"
                        className="hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </span>
                )}

                {selectedCategory !== 'all' && (
                  <span
                    id="active-chip-category"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 text-[11px] font-bold border border-emerald-200"
                  >
                    <span>Category: {selectedCategoryObj?.name || selectedCategory}</span>
                    <button
                      type="button"
                      onClick={() => onSelectCategory('all')}
                      aria-label="Remove category filter"
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {hasPriceFilter && (
                  <span
                    id="active-chip-price"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 text-[11px] font-bold border border-emerald-200"
                  >
                    <span>Price: {priceChipLabel}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setMinPriceInput('');
                        setMaxPriceInput('');
                      }}
                      aria-label="Remove price range filter"
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {filterInStockOnly && (
                  <span
                    id="active-chip-instock"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 text-[11px] font-bold border border-emerald-200"
                  >
                    <span>In Stock Only</span>
                    <button
                      type="button"
                      onClick={() => setFilterInStockOnly(false)}
                      aria-label="Remove in-stock filter"
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {filterVacuumOnly && (
                  <span
                    id="active-chip-vacuum"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 text-[11px] font-bold border border-emerald-200"
                  >
                    <span>Vacuum Sealed</span>
                    <button
                      type="button"
                      onClick={() => setFilterVacuumOnly(false)}
                      aria-label="Remove vacuum sealed filter"
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {filterDealsOnly && (
                  <span
                    id="active-chip-deals"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100 text-amber-950 text-[11px] font-bold border border-amber-200"
                  >
                    <span>Special Offers</span>
                    <button
                      type="button"
                      onClick={() => setFilterDealsOnly(false)}
                      aria-label="Remove special offers filter"
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>

              <button
                id="clear-all-filters-btn"
                type="button"
                onClick={handleResetAllFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear All</span>
              </button>
            </div>
          )}
        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length === 0 ? (
          <div
            id="catalog-empty-state"
            className="text-center py-16 px-4 bg-slate-50 rounded-3xl mt-6 border border-dashed border-slate-200"
          >
            <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">
              No products match your current search &amp; filters
            </h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
              {searchQuery.trim()
                ? `No items found for "${searchQuery.trim()}" with the selected filters.`
                : 'Try widening your price range, switching categories, or clearing the active filters.'}
            </p>
            <button
              id="empty-state-reset-filters-btn"
              type="button"
              onClick={handleResetAllFilters}
              className="mt-4 inline-flex items-center gap-1.5 px-5 py-2.5 bg-emerald-700 text-white rounded-full text-xs font-bold hover:bg-emerald-800 transition-colors shadow-sm cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5 md:gap-6 mt-6">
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
                  className="group min-w-0 bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl hover:border-emerald-400 transition-all duration-300 flex flex-col justify-between cursor-pointer"
                >
                  {/* Image Container */}
                  <div className="relative h-36 sm:h-52 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={resolveProductImageUrl(product.image, product)}
                      alt={product.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => handleProductImageError(e, product)}
                      className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500"
                    />

                    {/* Top Left Badges Overlay */}
                    <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 flex flex-col gap-1 sm:gap-1.5 items-start max-w-[68%] sm:max-w-[75%]">
                      {product.isFeatured && (
                        <span className="px-1.5 sm:px-2 py-0.5 rounded-md bg-emerald-800 text-white text-[9px] sm:text-[10px] font-extrabold flex items-center gap-1 shadow-sm leading-tight">
                          <Leaf className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-300 shrink-0" />
                          <span className="truncate">Featured</span>
                        </span>
                      )}
                      {product.isBestSeller && (
                        <span className="px-1.5 sm:px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[9px] sm:text-[10px] font-extrabold shadow-sm leading-tight">
                          Best Seller
                        </span>
                      )}
                      {product.isTrending && (
                        <span className="px-1.5 sm:px-2 py-0.5 rounded-md bg-rose-600 text-white text-[9px] sm:text-[10px] font-extrabold flex items-center gap-1 shadow-sm leading-tight">
                          <TrendingUp className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                          <span>Trending</span>
                        </span>
                      )}
                    </div>

                    {/* Top Right: Wishlist Heart + Admin Edit/Delete Icons (Admin Only) + Discount Badge */}
                    <div className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 z-20 flex flex-col items-end gap-1 sm:gap-1.5">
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
                              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform ${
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
                        <div className="px-1.5 sm:px-2 py-0.5 rounded-md bg-rose-600 text-white text-[9px] sm:text-[10px] font-black shadow-xs">
                          -{discountPercent}%
                        </div>
                      )}
                    </div>

                    {/* Feature Badge Ribbon (Bottom overlay on image) */}
                    {product.featureBadge && (
                      <div className="absolute bottom-0 inset-x-0 bg-slate-950/80 backdrop-blur-xs text-emerald-300 text-[9px] sm:text-[10px] font-bold px-2 sm:px-3 py-1 truncate flex items-center gap-1 sm:gap-1.5 border-t border-white/10">
                        <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-400 flex-shrink-0" />
                        <span className="truncate">{product.featureBadge}</span>
                      </div>
                    )}

                    {/* Quick View Button Hover (desktop) */}
                    <div className="hidden sm:flex absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity items-center justify-center pointer-events-none">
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
                  <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between space-y-2 sm:space-y-3 min-w-0">
                    <div className="min-w-0">
                      {/* Subtitle Branding */}
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-[11px] font-bold text-emerald-800 mb-1">
                        <span className="inline-flex items-center gap-1 bg-emerald-50 px-1.5 sm:px-2 py-0.5 rounded-md border border-emerald-200/60 max-w-full">
                          <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span className="sm:hidden truncate">{['garments','shoes','bags','sunglasses-accessories','electronics'].includes(product.category) ? 'Premium' : 'POS Origin'}</span>
                          <span className="hidden sm:inline truncate">{['garments','shoes','bags','sunglasses-accessories','electronics'].includes(product.category) ? 'Premium Quality · ' + (product.originLabel || 'Made in Bangladesh') : 'POS Guaranteed Coastal Origin'}</span>
                        </span>
                        <span className="text-slate-400 font-medium text-[10px] truncate">{product.unit}</span>
                      </div>

                      {/* Title & Bangla Title */}
                      <h3 className="font-bold text-slate-900 text-xs sm:text-base leading-snug group-hover:text-emerald-800 transition-colors line-clamp-2 break-words mt-1">
                        {product.title}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 font-medium line-clamp-1 break-words">
                        {product.banglaTitle}
                      </p>

                      {/* Origin indicator */}
                      <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-500 mt-1 sm:mt-1.5 min-w-0">
                        <MapPin className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                        <span className="truncate">{product.origin}</span>
                      </div>

                      {/* Dynamic Feature Pills */}
                      {product.featurePills && product.featurePills.length > 0 && (
                        <div className="hidden sm:flex flex-wrap gap-1 mt-2">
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

                      {/* Real Customer Reviews Aggregate (never shows seeded/fake ratings) + Shelf-Life */}
                      {(() => {
                        const realAgg = reviewAggregates[product.id];
                        return (
                          <div className="flex items-center gap-1 sm:gap-1.5 mt-1.5 sm:mt-2.5 flex-wrap">
                            {realAgg && realAgg.reviewCount > 0 ? (
                              <>
                                <div className="flex items-center text-amber-400">
                                  <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400" />
                                </div>
                                <span className="text-[11px] sm:text-xs font-bold text-slate-700">
                                  {realAgg.averageRating.toFixed(1)}
                                </span>
                                <span className="text-[10px] sm:text-[11px] text-slate-500">
                                  ({realAgg.reviewCount})
                                </span>
                              </>
                            ) : (
                              <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium">
                                No reviews yet
                              </span>
                            )}
                            <span className="hidden sm:inline text-slate-300">•</span>
                            <span className="hidden sm:inline text-[11px] text-emerald-700 font-semibold">
                              {product.category === 'electronics' ? 'Warranty: ' : ['garments','shoes','bags','sunglasses-accessories'].includes(product.category) ? 'Material: ' : 'Shelf-Life: '} {product.shelfLife.split('(')[0].trim()}
                            </span>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Price & Add Button */}
                    <div className="pt-2 sm:pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-1 sm:gap-1.5 flex-wrap">
                          <span className="text-sm sm:text-lg font-black text-slate-900">৳{product.price}</span>
                          {product.originalPrice && (
                            <span className="text-[10px] sm:text-xs text-slate-400 line-through">
                              ৳{product.originalPrice}
                            </span>
                          )}
                        </div>
                        <span className="hidden sm:block text-[10px] text-emerald-700 font-medium">
                          Easy-to-Ship Pack
                        </span>
                      </div>

                      {/* Add to Cart Button */}
                      <button
                        id={`add-to-cart-btn-${product.id}`}
                        onClick={(e) => handleAddWithFeedback(product, e)}
                        className={`min-h-[36px] sm:min-h-[38px] px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 transition-all active:scale-95 shadow-xs shrink-0 cursor-pointer ${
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

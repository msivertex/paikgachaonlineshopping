import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  Sparkles,
  Fish,
  Flame,
  Cookie,
  Layers,
  Leaf,
  Wheat,
  Droplets,
  Utensils,
  Package,
  Sprout,
  CupSoda,
  Gem,
  Heart,
  FolderOpen,
  ArrowRight,
  SearchX,
} from 'lucide-react';
import { Category, CategoryId, Product, UserProfile } from '../types';
import { CATEGORIES, PRODUCTS } from '../data/products';
import { SidebarMenu } from './SidebarMenu';
import { BrandLogo } from './BrandLogo';
import { handleProductImageError, resolveProductImageUrl } from '../utils/productImages';
import { getSearchSuggestions, isProductInStock } from '../utils/catalogSearchFilter';

interface HeaderProps {
  products?: Product[];
  categories?: Category[];
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  wishlistCount?: number;
  onOpenWishlist?: () => void;
  onOpenAuth: () => void;
  onOpenMyOrders?: () => void;
  customerOrderCount?: number;
  user: UserProfile | null;
  onQuickViewProduct: (product: Product) => void;
  onOpenAboutUs?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  products = PRODUCTS,
  categories = CATEGORIES,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
  wishlistCount = 0,
  onOpenWishlist,
  onOpenAuth,
  onOpenMyOrders,
  customerOrderCount = 0,
  user,
  onQuickViewProduct,
  onOpenAboutUs,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [avatarError, setAvatarError] = useState(false);
  const desktopSearchContainerRef = useRef<HTMLDivElement>(null);
  const mobileSearchContainerRef = useRef<HTMLDivElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setAvatarError(false);
  }, [user?.photoUrl]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const inDesktop = desktopSearchContainerRef.current?.contains(target) ?? false;
      const inMobile = mobileSearchContainerRef.current?.contains(target) ?? false;
      if (!inDesktop && !inMobile) {
        setIsSearchFocused(false);
        setActiveSuggestionIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmedQuery = searchQuery.trim();

  const suggestions = useMemo(
    () => getSearchSuggestions(searchQuery, products, categories, 3, 6),
    [searchQuery, products, categories]
  );

  type AutocompleteNavItem =
    | { type: 'category'; id: string; category: Category }
    | { type: 'product'; id: string; product: Product }
    | { type: 'view-all'; id: string };

  const navItems: AutocompleteNavItem[] = useMemo(() => {
    if (!trimmedQuery) return [];
    const list: AutocompleteNavItem[] = [];
    for (const cat of suggestions.categories) {
      list.push({ type: 'category', id: `cat-${cat.id}`, category: cat });
    }
    for (const prod of suggestions.products) {
      list.push({ type: 'product', id: `prod-${prod.id}`, product: prod });
    }
    if (suggestions.totalProductMatches > 0) {
      list.push({ type: 'view-all', id: 'view-all-results' });
    }
    return list;
  }, [trimmedQuery, suggestions]);

  useEffect(() => {
    setActiveSuggestionIndex(-1);
  }, [searchQuery]);

  const scrollToCatalog = () => {
    if (typeof document !== 'undefined') {
      document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCategorySuggestion = (cat: Category) => {
    onSelectCategory(cat.id);
    onSearchChange('');
    setIsSearchFocused(false);
    setActiveSuggestionIndex(-1);
    scrollToCatalog();
  };

  const handleSelectProductSuggestion = (prod: Product) => {
    onQuickViewProduct(prod);
    setIsSearchFocused(false);
    setActiveSuggestionIndex(-1);
  };

  const handleViewAllSearchResults = () => {
    setIsSearchFocused(false);
    setActiveSuggestionIndex(-1);
    scrollToCatalog();
  };

  const handleClearSearch = (focusInput?: 'desktop' | 'mobile') => {
    onSearchChange('');
    setActiveSuggestionIndex(-1);
    if (focusInput === 'desktop') {
      desktopInputRef.current?.focus();
    } else if (focusInput === 'mobile') {
      mobileInputRef.current?.focus();
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsSearchFocused(false);
      setActiveSuggestionIndex(-1);
      return;
    }

    if (!trimmedQuery) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsSearchFocused(true);
      if (navItems.length > 0) {
        setActiveSuggestionIndex((prev) => (prev + 1) % navItems.length);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIsSearchFocused(true);
      if (navItems.length > 0) {
        setActiveSuggestionIndex((prev) => (prev <= 0 ? navItems.length - 1 : prev - 1));
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (activeSuggestionIndex >= 0 && activeSuggestionIndex < navItems.length) {
        const chosen = navItems[activeSuggestionIndex];
        if (chosen.type === 'category') {
          handleSelectCategorySuggestion(chosen.category);
        } else if (chosen.type === 'product') {
          handleSelectProductSuggestion(chosen.product);
        } else {
          handleViewAllSearchResults();
        }
      } else {
        handleViewAllSearchResults();
      }
    }
  };

  const showDropdown = isSearchFocused && trimmedQuery.length > 0;

  const renderAutocompleteDropdown = (variant: 'desktop' | 'mobile') => {
    if (!showDropdown) return null;

    const listboxId =
      variant === 'desktop' ? 'desktop-search-suggestions' : 'mobile-search-suggestions';
    const hasAnyMatch =
      suggestions.categories.length > 0 || suggestions.products.length > 0;

    return (
      <div
        id={listboxId}
        role="listbox"
        aria-label="Search suggestions"
        className="absolute top-full mt-2 left-0 right-0 bg-white rounded-2xl shadow-2xl border border-emerald-100 overflow-hidden z-50"
      >
        {!hasAnyMatch ? (
          <div
            id={`${variant}-search-no-results`}
            className="p-5 text-center space-y-2.5"
          >
            <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <SearchX className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-800">
                No products or categories found for &ldquo;{trimmedQuery}&rdquo;
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Try searching in English or Bangla — e.g. Honey (মধু), Chui Jhal (চুই ঝাল), Shutki (শুঁটকি), Ghee (ঘি).
              </p>
            </div>
            <button
              id={`${variant}-search-no-results-clear-btn`}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleClearSearch(variant)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Search</span>
            </button>
          </div>
        ) : (
          <div className="max-h-[60dvh] sm:max-h-[420px] overflow-y-auto overscroll-contain divide-y divide-slate-100">
            {/* Category Suggestions */}
            {suggestions.categories.length > 0 && (
              <div>
                <div className="px-3 py-2 bg-slate-50/90 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                  <span>Matching Categories ({suggestions.categories.length})</span>
                  <span className="text-emerald-700 normal-case font-semibold">Filter Catalog</span>
                </div>
                <div className="divide-y divide-slate-100/80">
                  {suggestions.categories.map((cat) => {
                    const itemIndex = navItems.findIndex(
                      (item) => item.type === 'category' && item.category.id === cat.id
                    );
                    const isHighlighted = itemIndex === activeSuggestionIndex;
                    return (
                      <button
                        key={cat.id}
                        id={`${variant}-suggest-cat-${cat.id}`}
                        role="option"
                        type="button"
                        aria-selected={isHighlighted}
                        onMouseEnter={() => setActiveSuggestionIndex(itemIndex)}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSelectCategorySuggestion(cat)}
                        className={`w-full px-3 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                          isHighlighted
                            ? 'bg-emerald-50 ring-1 ring-inset ring-emerald-200'
                            : 'hover:bg-emerald-50/50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                            {getCategoryIcon(cat.iconName)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                              {cat.name}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">{cat.banglaName}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                            {cat.itemCount} items
                          </span>
                          <FolderOpen className="w-3.5 h-3.5 text-emerald-600" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Product Suggestions */}
            {suggestions.products.length > 0 && (
              <div>
                <div className="px-3 py-2 bg-slate-50/90 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                  <span>
                    Matching Products ({suggestions.totalProductMatches})
                  </span>
                  <span className="text-emerald-700 normal-case font-semibold">
                    ↑↓ Navigate · Enter Open
                  </span>
                </div>
                <div className="divide-y divide-slate-100/80">
                  {suggestions.products.map((prod) => {
                    const itemIndex = navItems.findIndex(
                      (item) => item.type === 'product' && item.product.id === prod.id
                    );
                    const isHighlighted = itemIndex === activeSuggestionIndex;
                    const inStock = isProductInStock(prod);
                    return (
                      <button
                        key={prod.id}
                        id={`${variant}-suggest-prod-${prod.id}`}
                        role="option"
                        type="button"
                        aria-selected={isHighlighted}
                        onMouseEnter={() => setActiveSuggestionIndex(itemIndex)}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSelectProductSuggestion(prod)}
                        className={`w-full px-3 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                          isHighlighted
                            ? 'bg-emerald-50 ring-1 ring-inset ring-emerald-200'
                            : 'hover:bg-emerald-50/50'
                        }`}
                      >
                        <img
                          src={resolveProductImageUrl(prod.image, prod)}
                          alt={prod.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => handleProductImageError(e, prod)}
                          className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg object-cover bg-slate-100 border border-slate-100 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                            {prod.title}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{prod.banglaTitle}</p>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                            <span className="text-emerald-700 font-extrabold">৳{prod.price}</span>
                            {prod.originalPrice && prod.originalPrice > prod.price && (
                              <span className="line-through text-slate-400">
                                ৳{prod.originalPrice}
                              </span>
                            )}
                            <span className="text-slate-300">·</span>
                            <span className="truncate">{prod.categoryName}</span>
                            {!inStock && (
                              <span className="px-1.5 py-0.2 rounded bg-rose-50 text-rose-600 text-[10px] font-bold shrink-0">
                                Out of stock
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* See all matching results in catalog */}
            {suggestions.totalProductMatches > 0 && (() => {
              const viewAllIdx = navItems.findIndex((item) => item.type === 'view-all');
              const isHighlighted = viewAllIdx === activeSuggestionIndex;
              return (
                <button
                  id={`${variant}-suggest-view-all`}
                  role="option"
                  type="button"
                  aria-selected={isHighlighted}
                  onMouseEnter={() => setActiveSuggestionIndex(viewAllIdx)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleViewAllSearchResults}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold transition-colors cursor-pointer ${
                    isHighlighted
                      ? 'bg-emerald-700 text-white'
                      : 'bg-emerald-50/70 hover:bg-emerald-100/70 text-emerald-900'
                  }`}
                >
                  <span>
                    View all {suggestions.totalProductMatches} matching product
                    {suggestions.totalProductMatches === 1 ? '' : 's'} in catalog
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              );
            })()}
          </div>
        )}
      </div>
    );
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sparkles':
        return <Sparkles className="w-3.5 h-3.5 text-amber-600" />;
      case 'Fish':
        return <Fish className="w-3.5 h-3.5 text-emerald-600" />;
      case 'Flame':
        return <Flame className="w-3.5 h-3.5 text-orange-600" />;
      case 'Cookie':
        return <Cookie className="w-3.5 h-3.5 text-amber-700" />;
      case 'Layers':
        return <Layers className="w-3.5 h-3.5 text-teal-600" />;
      case 'Wheat':
        return <Wheat className="w-3.5 h-3.5 text-amber-600" />;
      case 'Milk':
        return <Droplets className="w-3.5 h-3.5 text-amber-500" />;
      case 'Utensils':
        return <Utensils className="w-3.5 h-3.5 text-orange-600" />;
      case 'Pottery':
        return <Package className="w-3.5 h-3.5 text-amber-700" />;
      case 'Sprout':
        return <Sprout className="w-3.5 h-3.5 text-emerald-600" />;
      case 'CupSoda':
        return <CupSoda className="w-3.5 h-3.5 text-teal-600" />;
      case 'Gem':
        return <Gem className="w-3.5 h-3.5 text-sky-600" />;
      default:
        return <Leaf className="w-3.5 h-3.5 text-emerald-600" />;
    }
  };

  return (
    <header
      id="main-header"
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100/80 shadow-xs"
    >
      {/* Clean Top Green Banner — Centered Store Title Only */}
      <div
        id="header-top-green-banner"
        className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-900 text-white py-2 px-3 text-center"
      >
        <p className="text-[11px] sm:text-sm font-extrabold tracking-[0.14em] sm:tracking-[0.18em] uppercase break-words">
          PAIKGACHA ONLINE SHOPPING
        </p>
      </div>

      {/* Main Header Row: Menu Icon, POS Logo, Search Bar, Account, Cart */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 py-2 sm:py-3">
        <div className="flex items-center justify-between gap-1.5 sm:gap-3 md:gap-5">
          {/* Left: Menu Icon + POS Logo */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 min-w-0">
            <button
              id="sidebar-menu-toggle"
              onClick={() => setIsMobileMenuOpen(true)}
              className="min-w-[44px] min-h-[44px] w-11 h-11 text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-all border border-transparent hover:border-emerald-200 cursor-pointer flex items-center justify-center shrink-0"
              aria-label="Open navigation sidebar"
              title="Browse All Categories & Menu"
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            <a
              id="brand-logo-link"
              href="#hero-section"
              onClick={(e) => {
                e.preventDefault();
                onSelectCategory('all');
                onSearchChange('');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center group cursor-pointer shrink-0"
              title="Paikgacha Online Shopping - Home"
            >
              <BrandLogo variant="header" />
            </a>
          </div>

          {/* Center: Search Bar with Bilingual Live Autocomplete */}
          <div ref={desktopSearchContainerRef} className="hidden md:flex flex-1 max-w-2xl relative">
            <div className="relative w-full flex items-center">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                ref={desktopInputRef}
                id="header-search-input"
                type="text"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={showDropdown}
                aria-controls="desktop-search-suggestions"
                aria-activedescendant={
                  activeSuggestionIndex >= 0 && navItems[activeSuggestionIndex]
                    ? `desktop-suggest-${navItems[activeSuggestionIndex].id}`
                    : undefined
                }
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setIsSearchFocused(true);
                }}
                onFocus={() => setIsSearchFocused(true)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search honey (মধু), Dublar Char shutki (শুঁটকি), Chui Jhal (চুই ঝাল), crab, ghee..."
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
              />
              {searchQuery && (
                <button
                  id="clear-search-btn"
                  type="button"
                  onClick={() => handleClearSearch('desktop')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {renderAutocompleteDropdown('desktop')}
          </div>

          {/* Right: Wishlist + Account + Cart */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {onOpenWishlist && (
              <button
                id="header-wishlist-btn"
                type="button"
                onClick={onOpenWishlist}
                className="relative flex items-center justify-center min-w-[40px] min-h-[40px] w-10 h-10 rounded-full border border-slate-200 hover:border-rose-300 bg-white text-slate-700 hover:text-rose-600 hover:bg-rose-50/60 transition-all cursor-pointer shrink-0"
                aria-label="Open Wishlist"
                title={`Wishlist (${wishlistCount})`}
              >
                <Heart
                  className={`w-4.5 h-4.5 ${
                    wishlistCount > 0 ? 'fill-rose-500 text-rose-600' : ''
                  }`}
                />
                {wishlistCount > 0 && (
                  <span
                    id="header-wishlist-count"
                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center shadow-xs border border-white"
                  >
                    {wishlistCount}
                  </span>
                )}
              </button>
            )}

            <button
              id="user-account-btn"
              onClick={onOpenAuth}
              className="flex items-center justify-center gap-1.5 sm:gap-2 min-w-[40px] min-h-[40px] px-2 sm:px-3 py-1.5 sm:py-2 rounded-full border border-slate-200 hover:border-emerald-300 bg-white text-slate-700 hover:text-emerald-800 hover:bg-emerald-50/50 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Open Account and Profile"
            >
              {user?.photoUrl && !avatarError ? (
                <img
                  id="header-user-avatar-img"
                  src={user.photoUrl}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-6 h-6 rounded-full object-cover border border-emerald-200"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  {user ? user.name.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
                </div>
              )}
              <span className="hidden sm:inline max-w-[110px] truncate">
                {user ? user.name.split(' ')[0] : 'Account'}
              </span>
            </button>

            {onOpenMyOrders && (
              <button
                id="header-orders-btn"
                type="button"
                onClick={onOpenMyOrders}
                className="relative flex items-center justify-center gap-1.5 min-w-[40px] min-h-[40px] px-2 sm:px-3 py-1.5 sm:py-2 rounded-full border border-slate-200 hover:border-emerald-300 bg-white text-slate-700 hover:text-emerald-800 hover:bg-emerald-50/50 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
                aria-label="View My Orders"
                title={user ? `My Orders (${customerOrderCount})` : 'My Orders'}
              >
                <Package className="w-4 h-4 text-emerald-700" />
                <span className="hidden lg:inline">Orders</span>
                {user && customerOrderCount > 0 && (
                  <span
                    id="header-orders-count"
                    className="min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-700 text-white text-[10px] font-black flex items-center justify-center"
                  >
                    {customerOrderCount}
                  </span>
                )}
              </button>
            )}

            <button
              id="cart-drawer-trigger"
              onClick={onOpenCart}
              className="relative flex items-center justify-center gap-1.5 sm:gap-2 min-h-[40px] px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-sm transition-all hover:shadow-md active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
              aria-label="View Shopping Cart"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 ? (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black flex items-center justify-center">
                  {cartCount}
                </span>
              ) : (
                <span className="text-[11px] text-emerald-100">0</span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar with Live Autocomplete */}
        <div ref={mobileSearchContainerRef} className="mt-2.5 md:hidden relative">
          <div className="relative w-full flex items-center">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              ref={mobileInputRef}
              id="mobile-search-input"
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showDropdown}
              aria-controls="mobile-search-suggestions"
              aria-activedescendant={
                activeSuggestionIndex >= 0 && navItems[activeSuggestionIndex]
                  ? `mobile-suggest-${navItems[activeSuggestionIndex].id}`
                  : undefined
              }
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setIsSearchFocused(true);
              }}
              onFocus={() => setIsSearchFocused(true)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search honey (মধু), shutki (শুঁটকি), Chui Jhal (চুই ঝাল), crab, ghee..."
              className="w-full min-h-[42px] pl-10 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white focus:border-emerald-500"
            />
            {searchQuery && (
              <button
                id="mobile-clear-search-btn"
                type="button"
                onClick={() => handleClearSearch('mobile')}
                className="absolute inset-y-0 right-0 w-10 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {renderAutocompleteDropdown('mobile')}
        </div>
      </div>

      {/* Category Quick Filter Strip (All 15 Categories) */}
      <div className="border-t border-slate-100 bg-slate-50/70 overflow-x-auto no-scrollbar py-2 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-2 whitespace-nowrap">
          <button
            id="category-pill-all"
            onClick={() => onSelectCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-emerald-800 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            All Products ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              id={`category-pill-${cat.id}`}
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:text-emerald-800 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {getCategoryIcon(cat.iconName)}
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Slide-over Sidebar Menu */}
      <SidebarMenu
        products={products}
        categories={categories}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        selectedCategory={selectedCategory}
        onSelectCategory={onSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onOpenAboutUs={onOpenAboutUs}
      />
    </header>
  );
};

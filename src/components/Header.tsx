import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ShoppingCart,
  User,
  ChevronDown,
  Phone,
  MapPin,
  Menu,
  X,
  Sparkles,
  ShoppingBag,
  Fish,
  Flame,
  Cookie,
  Layers,
  Leaf,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { CategoryId, Product, UserProfile } from '../types';
import { CATEGORIES, PRODUCTS } from '../data/products';
import { SidebarMenu } from './SidebarMenu';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  user: UserProfile | null;
  onQuickViewProduct: (product: Product) => void;
  onOpenAboutUs?: () => void;
  onOpenAdmin?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
  onOpenAuth,
  user,
  onQuickViewProduct,
  onOpenAboutUs,
  onOpenAdmin,
}) => {
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const categoryDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(event.target as Node)
      ) {
        setIsCategoryOpen(false);
      }
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter products for live search preview
  const liveSearchResults = searchQuery.trim()
    ? PRODUCTS.filter(
        (p) =>
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.banglaTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.categoryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sparkles':
        return <Sparkles className="w-4 h-4 text-amber-600" />;
      case 'Fish':
        return <Fish className="w-4 h-4 text-emerald-600" />;
      case 'Flame':
        return <Flame className="w-4 h-4 text-orange-600" />;
      case 'Cookie':
        return <Cookie className="w-4 h-4 text-amber-700" />;
      case 'Layers':
        return <Layers className="w-4 h-4 text-teal-600" />;
      default:
        return <Leaf className="w-4 h-4 text-emerald-600" />;
    }
  };

  return (
    <header id="main-header" className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100/80 shadow-xs">
      {/* MSI VERTEX Corporate Sister Concern Thin Top Bar */}
      <div className="bg-slate-950 text-slate-300 text-[11px] py-1 px-4 sm:px-6 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span className="font-medium text-slate-200">
              Paikgacha Online Shopping — A Sister Concern of{' '}
              <button
                type="button"
                onClick={onOpenAboutUs}
                className="text-white font-bold hover:text-emerald-400 underline underline-offset-2 transition-colors cursor-pointer"
              >
                MSI VERTEX
              </button>
            </span>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-slate-400">
            <span className="hidden sm:inline text-amber-400 font-semibold tracking-wider">Identity • Vision • Victory</span>
            <span className="hidden sm:inline">•</span>
            <button
              type="button"
              onClick={onOpenAboutUs}
              className="hidden sm:inline text-emerald-400 hover:text-emerald-300 font-semibold transition-colors cursor-pointer"
            >
              About Us
            </button>
            {onOpenAdmin && (
              <>
                <span className="hidden sm:inline">•</span>
                <button
                  id="header-admin-entry-btn"
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1 text-slate-200 hover:text-emerald-300 font-bold transition-colors cursor-pointer"
                  title="Admin Sign In"
                >
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>Admin</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Top Banner Bar */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-emerald-800 text-emerald-50 text-xs py-1.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 font-medium">
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <span className="flex items-center gap-1.5 text-emerald-200">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>Paikgacha (৳40) &amp; Khulna/Bagerhat/Satkhira/Jashore (৳80) Delivery</span>
            </span>
            <span className="hidden md:inline-block text-emerald-400">•</span>
            <span className="hidden md:inline-flex items-center gap-1 text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% Raw Forest Honey & Vacuum Sun-Dried Specialties Guaranteed</span>
            </span>
          </div>
          <div className="flex items-center gap-4 text-emerald-200">
            <a
              id="top-phone-link"
              href="tel:+8801614261129"
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-semibold">+880 1614-261129</span>
            </a>
            <span className="text-emerald-500">|</span>
            <a
              id="top-whatsapp-link"
              href="https://wa.me/8801614261129?text=Hello%20Paikgacha%20Online%20Shopping,%20I%20want%20to%20place%20an%20order."
              target="_blank"
              rel="noreferrer"
              className="hover:text-emerald-300 font-semibold flex items-center gap-1 transition-colors"
            >
              <span>WhatsApp Order</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Header Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-3 md:gap-6">
          
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              id="sidebar-menu-toggle"
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-all border border-transparent hover:border-emerald-200 cursor-pointer flex items-center gap-1.5"
              aria-label="Open navigation sidebar"
              title="Browse All Categories & Menu"
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="hidden xl:inline-block text-xs font-bold text-slate-700">Menu</span>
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
              className="flex items-center group cursor-pointer"
              title="Paikgacha Online Shopping - Home"
            >
              <BrandLogo variant="header" />
            </a>
          </div>

          {/* Search Bar with Live Suggestions */}
          <div ref={searchContainerRef} className="hidden md:flex flex-1 max-w-xl relative">
            <div className="relative w-full flex items-center">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                id="header-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                placeholder="Search Khulisha honey, Dublar Char shutki, Chui Jhal, Golpata syrup, Hogla mats..."
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
              />
              {searchQuery && (
                <button
                  id="clear-search-btn"
                  onClick={() => onSearchChange('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Live Search Results Dropdown */}
            {isSearchFocused && liveSearchResults.length > 0 && (
              <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="p-2 bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 flex justify-between items-center">
                  <span>Matching Products ({liveSearchResults.length})</span>
                  <span className="text-emerald-700">Instant Preview</span>
                </div>
                <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {liveSearchResults.map((prod) => (
                    <button
                      key={prod.id}
                      onClick={() => {
                        onQuickViewProduct(prod);
                        setIsSearchFocused(false);
                      }}
                      className="w-full p-2.5 flex items-center gap-3 hover:bg-emerald-50/50 transition-colors text-left"
                    >
                      <img
                        src={prod.image}
                        alt={prod.title}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-lg object-cover bg-slate-100 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {prod.title}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                          <span className="text-emerald-700 font-bold">৳{prod.price}</span>
                          {prod.originalPrice && (
                            <span className="line-through text-slate-400">৳{prod.originalPrice}</span>
                          )}
                          <span className="text-slate-300">•</span>
                          <span className="truncate">{prod.categoryName}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Action Items: Categories Dropdown, User Account, Shopping Cart */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Categories Dropdown Menu */}
            <div ref={categoryDropdownRef} className="relative hidden lg:block">
              <button
                id="categories-dropdown-btn"
                onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all ${
                  isCategoryOpen
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-slate-50'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
                <span>Categories</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isCategoryOpen ? 'rotate-180 text-emerald-600' : ''}`} />
              </button>

              {isCategoryOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Browse Categories
                  </div>
                  <button
                    onClick={() => {
                      onSelectCategory('all');
                      setIsCategoryOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                      selectedCategory === 'all'
                        ? 'bg-emerald-600 text-white font-semibold'
                        : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4" />
                      All Products
                    </span>
                    <span className="text-[11px] opacity-75">{PRODUCTS.length} items</span>
                  </button>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        onSelectCategory(cat.id);
                        setIsCategoryOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                        selectedCategory === cat.id
                          ? 'bg-emerald-600 text-white font-semibold'
                          : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {getCategoryIcon(cat.iconName)}
                        <span>{cat.name}</span>
                      </span>
                      {cat.featuredTag ? (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                          selectedCategory === cat.id ? 'bg-emerald-500 text-white' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {cat.featuredTag}
                        </span>
                      ) : (
                        <span className="text-[11px] opacity-75">{cat.itemCount}</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* User Account / Login Button */}
            <button
              id="user-account-btn"
              onClick={onOpenAuth}
              className="flex items-center gap-2 px-3 py-2 rounded-full border border-slate-200 hover:border-emerald-300 bg-white text-slate-700 hover:text-emerald-800 hover:bg-emerald-50/50 text-xs font-semibold transition-all"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                {user ? user.name.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
              </div>
              <span className="hidden sm:inline">
                {user ? user.name.split(' ')[0] : 'Login / Signup'}
              </span>
            </button>

            {/* Shopping Cart Button with Count Badge */}
            <button
              id="cart-drawer-trigger"
              onClick={onOpenCart}
              className="relative flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all hover:shadow-md active:scale-95"
              aria-label="View Shopping Cart"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 ? (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black flex items-center justify-center animate-pulse">
                  {cartCount}
                </span>
              ) : (
                <span className="text-[11px] text-emerald-100">0</span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="mt-2.5 md:hidden">
          <div className="relative w-full flex items-center">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              id="mobile-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Sundarbans honey (মধু), Dublar Char shutki (শুঁটকি), Chui Jhal, Golpata gur, Hogla mats..."
              className="w-full pl-10 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-full text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Pills Strip (Quick Scroll) */}
      <div className="border-t border-slate-100 bg-slate-50/70 overflow-x-auto no-scrollbar py-2 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-2 whitespace-nowrap">
          <button
            id="category-pill-all"
            onClick={() => onSelectCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              selectedCategory === 'all'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-emerald-800 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            All Products ({PRODUCTS.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              id={`category-pill-${cat.id}`}
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:text-emerald-800 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {getCategoryIcon(cat.iconName)}
              <span>{cat.name}</span>
              {cat.featuredTag && (
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-full font-bold ml-0.5">
                  ★
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Slide-over Spacious Sidebar Menu */}
      <SidebarMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        selectedCategory={selectedCategory}
        onSelectCategory={onSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        user={user}
        onOpenAuth={onOpenAuth}
        onQuickViewProduct={onQuickViewProduct}
        onOpenAboutUs={onOpenAboutUs}
        onOpenAdmin={onOpenAdmin}
      />
    </header>
  );
};

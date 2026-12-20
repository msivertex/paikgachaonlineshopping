import React, { useEffect, useState } from 'react';
import {
  X,
  Search,
  User,
  ShoppingBag,
  Fish,
  Flame,
  Cookie,
  Layers,
  Sparkles,
  Phone,
  MessageSquare,
  MapPin,
  ChevronDown,
  ShieldCheck,
  Package,
  Leaf,
  ArrowRight,
  CheckCircle2,
  Wheat,
  Droplets,
  Utensils,
  Sprout,
  CupSoda,
  Gem,
  Heart,
} from 'lucide-react';
import { Category, CategoryId, Product, UserProfile } from '../types';
import { CATEGORIES, PRODUCTS, PAIKGACHA_UNIONS } from '../data/products';
import { BrandLogo } from './BrandLogo';

// Detailed sub-category tags for Coastal categories
const CATEGORY_SUBCATEGORIES: Record<string, { name: string; query: string }[]> = {
  all: [],
  'sundarbans-honey': [
    { name: 'Khulisha Flower Honey', query: 'khulisha' },
    { name: 'Bain & Goran Wild Honey', query: 'goran' },
    { name: 'Organic Beeswax Blocks', query: 'beeswax' },
    { name: 'Raw Honeycomb Jars', query: 'comb' },
  ],
  'dublar-char-shutki': [
    { name: 'Vacuum Packed Loitta', query: 'loitta' },
    { name: 'Silver Rupchanda (Pomfret)', query: 'rupchanda' },
    { name: 'Sun-Dried Shrimp (Chingri)', query: 'chingri' },
    { name: 'Chemical-Free Chepa / Mola', query: 'mola' },
  ],
  'coastal-spices-oil': [
    { name: 'Paikgacha Fresh Chui Jhal', query: 'chui' },
    { name: 'Roasted Chui Jhal Powder', query: 'powder' },
    { name: 'Cold-Pressed Mustard Oil', query: 'mustard' },
    { name: 'Sun-Dried Red Chillies', query: 'chilli' },
  ],
  'golpata-palm-sweets': [
    { name: 'Golpata Nalan Syrup', query: 'nalan' },
    { name: 'Golpata Patali Jaggery', query: 'patali' },
    { name: 'Date-Palm Nolen Gur', query: 'khejur' },
  ],
  'eco-crafts-mats': [
    { name: 'Handwoven Hogla Mats', query: 'hogla' },
    { name: 'Pure Shimul & Karpas Cotton', query: 'cotton' },
    { name: 'Coconut Shell & Wood Craft', query: 'coconut' },
  ],
  'chui-jhal-culinary': [
    { name: 'Old-Tree Gacha Chui Root', query: 'gacha' },
    { name: 'Chui Jhal Curry Masala', query: 'masala' },
    { name: 'Chui Infused Mustard Oil', query: 'infused' },
  ],
  'organic-rice-grains': [
    { name: 'Dheki Red Rice (Lal Chal)', query: 'red rice' },
    { name: 'Aromatic Kalijira Polao', query: 'kalijira' },
    { name: 'Balam Rice & Lal Chira', query: 'balam' },
  ],
  'fresh-crab-sea-fish': [
    { name: 'Sundarbans Mud Crab', query: 'crab' },
    { name: 'Paikgacha Bagda Prawn', query: 'bagda' },
    { name: 'Shibsa Bhetki & Rupchanda', query: 'bhetki' },
  ],
  'herbal-wellness': [
    { name: 'Moringa Leaf Powder', query: 'moringa' },
    { name: 'Wild Tulsi Herbal Tea', query: 'tulsi' },
    { name: 'Triphala & Arjun Bark', query: 'triphala' },
  ],
  'dairy-ghee': [
    { name: 'Deshi Cow Gawa Ghee', query: 'gawa' },
    { name: 'Char Buffalo Ghee', query: 'buffalo' },
    { name: 'Clay-Pot Mishti & Tok Doi', query: 'doi' },
  ],
  'pickles-preserves': [
    { name: 'Green Mango & Jolpai Achar', query: 'mango' },
    { name: 'Chui Garlic Mustard Pickle', query: 'garlic' },
    { name: 'Wild Keora Fruit Achar', query: 'keora' },
  ],
  'clay-earthenware': [
    { name: 'Terracotta Cooking Hari', query: 'hari' },
    { name: 'Self-Cooling Clay Kolshi', query: 'kolshi' },
    { name: 'Clay Tea Cups & Pitha Khola', query: 'clay' },
  ],
  'organic-veggies-greens': [
    { name: 'Lal Shak, Kolmi & Pui', query: 'shak' },
    { name: 'Bombai & Deshi Chillies', query: 'bombai' },
    { name: 'Sajna & Kochur Loti', query: 'kochu' },
  ],
  'coastal-beverages': [
    { name: 'Golpata Ginger Sharbat', query: 'sharbat' },
    { name: 'Deshi Bel Concentrate', query: 'bel' },
    { name: 'Aam Pora & Honey Citrus', query: 'aam' },
  ],
  'artisan-sea-salts': [
    { name: 'Unrefined Coastal Sea Salt', query: 'sea salt' },
    { name: 'Flaky Finishing Salt', query: 'flaky' },
    { name: 'Chui Salt & Bit Lobon', query: 'lobon' },
  ],
};

interface SidebarMenuProps {
  products?: Product[];
  categories?: Category[];
  isOpen: boolean;
  onClose: () => void;
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  user: UserProfile | null;
  onOpenAuth: () => void;
  onOpenWishlist?: () => void;
  wishlistCount?: number;
  onOpenMyOrders?: () => void;
  customerOrderCount?: number;
  onQuickViewProduct: (product: Product) => void;
  onOpenAboutUs?: () => void;
  onOpenAdmin?: () => void;
}

export const SidebarMenu: React.FC<SidebarMenuProps> = ({
  products = PRODUCTS,
  categories = CATEGORIES,
  isOpen,
  onClose,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  user,
  onOpenAuth,
  onOpenWishlist,
  wishlistCount = 0,
  onOpenMyOrders,
  customerOrderCount = 0,
  onQuickViewProduct,
  onOpenAboutUs,
  onOpenAdmin,
}) => {
  const [expandedCategory, setExpandedCategory] = useState<CategoryId | null>(null);
  const [localSearch, setLocalSearch] = useState('');
  const [showUnionCoverage, setShowUnionCoverage] = useState(false);

  // Lock body scroll when sidebar is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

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
      case 'Wheat':
        return <Wheat className="w-4 h-4 text-amber-600" />;
      case 'Milk':
        return <Droplets className="w-4 h-4 text-amber-500" />;
      case 'Utensils':
        return <Utensils className="w-4 h-4 text-orange-600" />;
      case 'Pottery':
        return <Package className="w-4 h-4 text-amber-700" />;
      case 'Sprout':
        return <Sprout className="w-4 h-4 text-emerald-600" />;
      case 'CupSoda':
        return <CupSoda className="w-4 h-4 text-teal-600" />;
      case 'Gem':
        return <Gem className="w-4 h-4 text-sky-600" />;
      default:
        return <Leaf className="w-4 h-4 text-slate-600" />;
    }
  };

  const handleCategoryClick = (catId: CategoryId) => {
    onSelectCategory(catId);
    onSearchChange('');
    onClose();
    const productsSection = document.getElementById('products-section');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubCategoryClick = (catId: CategoryId, query: string) => {
    onSelectCategory(catId);
    onSearchChange(query);
    onClose();
    const productsSection = document.getElementById('products-section');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (localSearch.trim()) {
      onSearchChange(localSearch.trim());
      onClose();
      const productsSection = document.getElementById('products-section');
      if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      aria-labelledby="sidebar-menu-title"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300 ease-out"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 left-0 max-w-full flex h-full pointer-events-none">
        {/* Full-height slide-over drawer panel */}
        <div className="w-80 sm:w-96 max-w-[90vw] sm:max-w-md bg-white h-screen max-h-screen shadow-2xl flex flex-col z-50 transform transition-transform duration-300 ease-out border-r border-slate-200 pointer-events-auto">
          
          {/* 1. Top Header with Brand Logo & High-Contrast Close Button */}
          <div className="p-3.5 sm:p-4 border-b border-slate-100 bg-white text-slate-900 flex items-center justify-between shadow-xs flex-shrink-0">
            <div className="flex items-center gap-2">
              <BrandLogo variant="sidebar" />
            </div>

            {/* Clear Close Button */}
            <button
              id="close-sidebar-menu-btn"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all border border-slate-200 active:scale-95 cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 2. In-Sidebar Search Bar */}
          <div className="p-3.5 border-b border-slate-100 bg-slate-50/70 flex-shrink-0">
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search honey, shutki, chui jhal, mats..."
                className="w-full pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-2xs"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => setLocalSearch('')}
                  className="absolute right-2.5 top-3 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>
          </div>

          {/* 3. Scrollable Categories & Navigation Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar min-h-0">
            
            {/* Quick Highlights: Sundarbans Honey & Dublar Char Shutki */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleCategoryClick('sundarbans-honey')}
                className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/20 border border-amber-200/80 text-left hover:border-amber-400 transition-all group"
              >
                <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 group-hover:scale-110 transition-transform" />
                  <span>Wild Honey</span>
                </div>
                <p className="text-[10px] text-slate-600 mt-0.5">Raw Sundarbans Jar</p>
              </button>

              <button
                onClick={() => handleCategoryClick('dublar-char-shutki')}
                className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/20 border border-emerald-200/80 text-left hover:border-emerald-400 transition-all group"
              >
                <div className="flex items-center gap-1.5 text-emerald-900 font-bold text-xs">
                  <Fish className="w-3.5 h-3.5 text-emerald-600 group-hover:scale-110 transition-transform" />
                  <span>Vacuum Shutki</span>
                </div>
                <p className="text-[10px] text-slate-600 mt-0.5">Dublar Char Sun-Cured</p>
              </button>
            </div>

            {/* Main Categories Section */}
            <div>
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  Coastal Categories (১৫টি উপকূলীয় ক্যাটেগরি)
                </span>
                <span className="text-[11px] font-semibold text-emerald-800">
                  {categories.length} Categories
                </span>
              </div>

              <div className="space-y-1.5">
                {/* "All Specialties" Item */}
                <button
                  onClick={() => handleCategoryClick('all')}
                  className={`w-full flex items-center justify-between p-3 rounded-2xl text-left transition-all ${
                    selectedCategory === 'all'
                      ? 'bg-emerald-800 text-white font-bold shadow-sm'
                      : 'bg-slate-50/80 hover:bg-emerald-50 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      selectedCategory === 'all' ? 'bg-white/20 text-white' : 'bg-white text-slate-700 shadow-2xs'
                    }`}>
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold">All Coastal Specialties (সব পণ্য)</div>
                      <div className={`text-[10px] ${selectedCategory === 'all' ? 'text-emerald-100' : 'text-slate-500'}`}>
                        Non-perishable transportable goods
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    selectedCategory === 'all' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {products.length}
                  </span>
                </button>

                {/* Categories with Sub-category accordion toggle */}
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  const isExpanded = expandedCategory === cat.id;
                  const subcats = CATEGORY_SUBCATEGORIES[cat.id] || [];

                  return (
                    <div key={cat.id} className="rounded-2xl border border-slate-100 overflow-hidden bg-white shadow-2xs">
                      {/* Main Category Row */}
                      <div
                        className={`flex items-center justify-between p-3 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-950 font-bold'
                            : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div
                          onClick={() => handleCategoryClick(cat.id)}
                          className="flex items-center gap-3 flex-1 min-w-0"
                        >
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                            isSelected ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {getCategoryIcon(cat.iconName)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold truncate flex items-center gap-1.5">
                              <span>{cat.name}</span>
                              {cat.featuredTag && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded-full font-bold bg-amber-100 text-amber-800">
                                  ★ {cat.featuredTag}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 truncate">{cat.banglaName}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 flex-shrink-0">
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                            isSelected ? 'bg-emerald-200 text-emerald-900' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {cat.itemCount}
                          </span>

                          {subcats.length > 0 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedCategory(isExpanded ? null : cat.id);
                              }}
                              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors"
                              aria-label="Toggle subcategories"
                            >
                              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180 text-emerald-600' : ''}`} />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Sub-categories expandable list with chips */}
                      {isExpanded && subcats.length > 0 && (
                        <div className="p-2.5 bg-slate-50/90 border-t border-slate-100 space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
                          <div className="text-[10px] uppercase font-bold text-slate-400 px-1">
                            Popular in {cat.name}:
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {subcats.map((sub, i) => (
                              <button
                                key={i}
                                onClick={() => handleSubCategoryClick(cat.id, sub.query)}
                                className="px-2.5 py-1 rounded-xl bg-white hover:bg-emerald-700 hover:text-white border border-slate-200/80 text-[11px] font-medium text-slate-700 transition-all flex items-center gap-1 shadow-2xs active:scale-95"
                              >
                                <span>{sub.name}</span>
                                <ArrowRight className="w-2.5 h-2.5 opacity-60" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Local Coverage & Union List Collapsible */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <button
                onClick={() => setShowUnionCoverage(!showUnionCoverage)}
                className="w-full flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Paikgacha &amp; Regional Coverage</h4>
                    <p className="text-[10px] text-slate-500">Paikgacha 10 Unions (৳40) • Khulna/Bagerhat/Satkhira/Jashore (৳80)</p>
                  </div>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showUnionCoverage ? 'rotate-180 text-emerald-600' : ''}`} />
              </button>

              {showUnionCoverage && (
                <div className="pt-2 border-t border-slate-200/70 text-[11px] text-slate-600 space-y-1 animate-in fade-in duration-150">
                  <p className="font-semibold text-emerald-800">Direct Doorstep Delivery Available in:</p>
                  <ul className="grid grid-cols-2 gap-1 text-[10px] text-slate-700 pt-1">
                    {PAIKGACHA_UNIONS.map((union, idx) => (
                      <li key={idx} className="flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 flex-shrink-0" />
                        <span className="truncate">{union}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Trust & Guarantee Box */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 text-xs text-emerald-950 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>POS Guaranteed Coastal Origin</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                100% Raw honey in dark glass, hygienic vacuum-sealed Dublar Char shutki, mature Chui Jhal stems, and artisan Hogla mats with Cash on Delivery.
              </p>
            </div>

            {/* MSI VERTEX Sister Concern Brand Box */}
            {onOpenAboutUs && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAboutUs();
                }}
                className="w-full p-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-left transition-colors border border-slate-800 space-y-1.5 cursor-pointer block"
              >
                <div className="flex items-center gap-3">
                  <div className="p-1 bg-white rounded-xl flex-shrink-0">
                    <img
                      src="/assets/aistudio/msi-vertex-logo_1b281246.png"
                      alt="MSI VERTEX - Identity • Vision • Victory"
                      className="h-10 w-10 object-contain"
                      loading="eager"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">A Sister Concern of MSI VERTEX</span>
                      <ArrowRight className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    </div>
                    <p className="text-[10px] text-slate-300 mt-0.5">
                      Identity • Vision • Victory — Paikgacha Online Shopping.
                    </p>
                  </div>
                </div>
              </button>
            )}

            {/* Customer Wishlist Entry */}
            {onOpenWishlist && (
              <button
                id="sidebar-wishlist-btn"
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWishlist();
                }}
                className="w-full p-3 rounded-2xl bg-rose-50/80 hover:bg-rose-100/80 text-rose-950 border border-rose-200 hover:border-rose-300 transition-colors flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center flex-shrink-0">
                    <Heart className="w-4 h-4 fill-white" />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-xs font-bold flex items-center gap-1.5">
                      <span>My Wishlist (পছন্দের তালিকা)</span>
                      <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-extrabold">
                        {wishlistCount}
                      </span>
                    </p>
                    <p className="text-[10px] text-rose-800/80 truncate">
                      {user
                        ? 'Your private saved coastal products'
                        : 'Saved items merge when you sign in'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
              </button>
            )}

            {/* Customer My Orders & Live Tracking Entry */}
            {onOpenMyOrders && (
              <button
                id="sidebar-my-orders-btn"
                type="button"
                onClick={() => {
                  onClose();
                  onOpenMyOrders();
                }}
                className="w-full p-3 rounded-2xl bg-emerald-50/80 hover:bg-emerald-100/80 text-emerald-950 border border-emerald-200 hover:border-emerald-400 transition-colors flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center flex-shrink-0">
                    <Package className="w-4 h-4" />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-xs font-bold flex items-center gap-1.5">
                      <span>My Orders &amp; Tracking</span>
                      {user && (
                        <span className="px-1.5 py-0.2 rounded-full bg-emerald-700 text-white text-[10px] font-extrabold">
                          {customerOrderCount}
                        </span>
                      )}
                    </p>
                    <p className="text-[10px] text-emerald-800/80 truncate">
                      {user
                        ? 'Live POS- order status & PDF invoice'
                        : 'Sign in to view & track your own orders'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
              </button>
            )}

            {/* Admin Portal Entry */}
            {onOpenAdmin && (
              <button
                id="sidebar-admin-entry-btn"
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdmin();
                }}
                className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 border border-slate-200 hover:border-emerald-300 transition-colors flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold">Admin Panel</p>
                    <p className="text-[10px] text-slate-500">Google Sign-In (Authorized Staff)</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            )}

          </div>

          {/* 4. Footer with Direct Hotline & WhatsApp Order */}
          <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2.5 flex-shrink-0">
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
              <span>Frontier Sourcing Desk</span>
              <span className="text-emerald-700 font-bold">9:00 AM - 10:00 PM</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a
                href="tel:+8801614261129"
                className="py-2.5 px-3 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors text-center shadow-2xs"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Call Hotline</span>
              </a>

              <a
                href="https://wa.me/8801614261129?text=Hello%20Paikgacha%20Online%20Shopping,%20I%20want%20to%20place%20an%20order."
                target="_blank"
                rel="noreferrer"
                className="py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs text-center"
              >
                <MessageSquare className="w-3.5 h-3.5 text-emerald-200" />
                <span>WhatsApp</span>
              </a>
            </div>

            <div className="text-center text-[10px] text-slate-400">
              Paikgacha, Khulna, 9280 • Bangladesh
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

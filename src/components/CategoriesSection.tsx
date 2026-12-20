import React from 'react';
import {
  Sparkles,
  Fish,
  Flame,
  Cookie,
  Layers,
  ArrowRight,
  ShieldCheck,
  Leaf,
  Wheat,
  Utensils,
  Sprout,
  CupSoda,
  Gem,
  Droplets,
  Package,
} from 'lucide-react';
import { Category, CategoryId, Product } from '../types';
import { CATEGORIES, PRODUCTS } from '../data/products';

interface CategoriesSectionProps {
  products?: Product[];
  categories?: Category[];
  selectedCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
}

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  products = PRODUCTS,
  categories = CATEGORIES,
  selectedCategory,
  onSelectCategory,
}) => {
  const getCategoryIcon = (iconName: string, className = 'w-5 h-5') => {
    switch (iconName) {
      case 'Sparkles':
        return <Sparkles className={className} />;
      case 'Fish':
        return <Fish className={className} />;
      case 'Flame':
        return <Flame className={className} />;
      case 'Cookie':
        return <Cookie className={className} />;
      case 'Layers':
        return <Layers className={className} />;
      case 'Wheat':
        return <Wheat className={className} />;
      case 'Milk':
        return <Droplets className={className} />;
      case 'Utensils':
        return <Utensils className={className} />;
      case 'Pottery':
        return <Package className={className} />;
      case 'Sprout':
        return <Sprout className={className} />;
      case 'CupSoda':
        return <CupSoda className={className} />;
      case 'Gem':
        return <Gem className={className} />;
      default:
        return <Leaf className={className} />;
    }
  };

  return (
    <section id="categories-section" className="py-12 bg-slate-50 border-y border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Southern Frontier Coastal Origin</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {categories.length} Coastal &amp; Sundarbans Categories
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
              Explore {products.length} authentic coastal specialties sustainably sourced from Paikgacha, Koyra, Sundarbans &amp; Dublar Char.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="view-all-cats-btn"
              onClick={() => {
                onSelectCategory('all');
                document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`text-xs font-bold px-4 py-2 rounded-full border transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:text-emerald-800'
              }`}
            >
              All Specialties ({products.length})
            </button>
          </div>
        </div>

        {/* Categories Interactive Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-5">
          {categories.map((category) => {
            const isSelected = selectedCategory === category.id;
            return (
              <div
                key={category.id}
                id={`cat-card-${category.id}`}
                onClick={() => {
                  onSelectCategory(category.id);
                  document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`group relative min-w-0 overflow-hidden rounded-xl sm:rounded-2xl cursor-pointer transition-all duration-300 flex flex-col justify-between border ${
                  isSelected
                    ? 'ring-2 ring-emerald-700 border-emerald-700 shadow-lg bg-white scale-[1.01]'
                    : 'bg-white border-slate-200/90 hover:border-emerald-400 hover:shadow-md hover:-translate-y-0.5'
                }`}
              >
                {/* Image Header with Gradient Overlay */}
                <div className="relative h-28 sm:h-36 w-full overflow-hidden bg-slate-100">
                  <img
                    src={category.image}
                    alt={category.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />

                  {/* Icon badge */}
                  <div className={`absolute top-2 left-2 sm:top-2.5 sm:left-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl flex items-center justify-center shadow-md ${
                    isSelected
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white/95 backdrop-blur-xs text-slate-900'
                  }`}>
                    {getCategoryIcon(category.iconName, 'w-3.5 h-3.5 sm:w-4 sm:h-4')}
                  </div>

                  {/* Item Count */}
                  <div className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 bg-slate-950/75 backdrop-blur-xs text-white text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full">
                    {category.itemCount} items
                  </div>

                  {/* Bangla Subtitle Overlay */}
                  <div className="absolute bottom-1.5 left-2 right-2 sm:bottom-2 sm:left-3 sm:right-3 text-white">
                    <span className="text-[10px] sm:text-[11px] font-bold text-emerald-300 drop-shadow-xs block leading-tight line-clamp-1">
                      {category.banglaName}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2 sm:space-y-2.5 min-w-0">
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 text-xs sm:text-sm leading-snug group-hover:text-emerald-800 transition-colors line-clamp-2 break-words">
                      {category.name}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {category.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1">
                    <span className={`text-[10px] sm:text-[11px] font-bold flex items-center gap-1 shrink-0 ${
                      isSelected ? 'text-emerald-800' : 'text-slate-600 group-hover:text-emerald-800'
                    }`}>
                      {isSelected ? 'Viewing' : 'Explore'}
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                    </span>
                    {category.featuredTag && (
                      <span className="hidden sm:inline text-[10px] font-semibold text-emerald-700 truncate">
                        {category.featuredTag}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

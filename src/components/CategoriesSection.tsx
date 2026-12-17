import React from 'react';
import {
  Sparkles,
  Fish,
  Flame,
  Cookie,
  Layers,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Leaf,
} from 'lucide-react';
import { CategoryId } from '../types';
import { CATEGORIES } from '../data/products';

interface CategoriesSectionProps {
  selectedCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
}

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  const getCategoryIcon = (iconName: string, className = 'w-6 h-6') => {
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
              5 Coastal Organic Categories
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
              Authentic non-perishable specialties sustainably harvested from Paikgacha, Koyra, Sundarbans & Dublar Char.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="view-all-cats-btn"
              onClick={() => {
                onSelectCategory('all');
                document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`text-xs font-bold px-4 py-2 rounded-full border transition-all ${
                selectedCategory === 'all'
                  ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:text-emerald-800'
              }`}
            >
              All Specialties
            </button>
          </div>
        </div>

        {/* Categories Interactive Grid (5 distinct items) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category.id;
            return (
              <div
                key={category.id}
                id={`cat-card-${category.id}`}
                onClick={() => {
                  onSelectCategory(category.id);
                  document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`group relative overflow-hidden rounded-2xl cursor-pointer transition-all duration-300 flex flex-col justify-between border ${
                  isSelected
                    ? 'ring-2 ring-emerald-700 border-emerald-700 shadow-lg bg-white scale-[1.02]'
                    : 'bg-white border-slate-200/90 hover:border-emerald-400 hover:shadow-md hover:-translate-y-1'
                }`}
              >
                {/* Image Header with Gradient Overlay */}
                <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                  <img
                    src={category.image}
                    alt={category.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />

                  {/* Icon badge */}
                  <div className={`absolute top-3 left-3 w-9 h-9 rounded-xl flex items-center justify-center shadow-md ${
                    isSelected
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white/95 backdrop-blur-xs text-slate-900'
                  }`}>
                    {getCategoryIcon(category.iconName, 'w-4 h-4')}
                  </div>

                  {/* Special Tag or Count */}
                  {category.featuredTag ? (
                    <div className="absolute top-3 right-3 bg-amber-400 text-slate-950 font-black text-[9px] uppercase px-2 py-0.5 rounded-full shadow-sm">
                      {category.featuredTag}
                    </div>
                  ) : (
                    <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded-full">
                      {category.itemCount} items
                    </div>
                  )}

                  {/* Bangla Subtitle Overlay */}
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <span className="text-xs font-bold text-emerald-300 drop-shadow-xs block leading-tight">
                      {category.banglaName}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm leading-snug group-hover:text-emerald-800 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {category.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className={`text-[11px] font-bold flex items-center gap-1 ${
                      isSelected ? 'text-emerald-800' : 'text-slate-600 group-hover:text-emerald-800'
                    }`}>
                      {isSelected ? 'Viewing' : 'Explore'}
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                      Non-Perishable
                    </span>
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

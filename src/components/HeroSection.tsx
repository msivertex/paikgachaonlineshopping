import React from 'react';
import {
  Sparkles,
  ShoppingBag,
  Truck,
  ShieldCheck,
  PhoneCall,
  Clock,
  ArrowRight,
  Flame,
  Fish,
  Leaf,
  Package,
  Layers,
} from 'lucide-react';
import { CategoryId } from '../types';
import heroHoneyImg from '../assets/images/sundarbans_wild_honey_1797535499576.jpg';

interface HeroSectionProps {
  onExploreHoney: () => void;
  onExploreCategory: (category: CategoryId) => void;
  onViewDeals: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreHoney,
  onExploreCategory,
  onViewDeals,
}) => {
  return (
    <section id="hero-section" className="relative overflow-hidden bg-gradient-to-b from-emerald-50/70 via-slate-50 to-white pt-4 pb-8 sm:pt-6 sm:pb-12">
      {/* Subtle decorative background shapes */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-amber-200/30 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-emerald-200/30 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          
          {/* Left Hero Content */}
          <div className="lg:col-span-7 space-y-5 text-left">
            {/* Location & Trust Tag */}
            <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 max-w-full px-3 py-1.5 rounded-2xl sm:rounded-full bg-emerald-100/90 border border-emerald-300 text-emerald-950 text-[11px] sm:text-xs font-bold tracking-wide">
              <span className="flex h-2 w-2 rounded-full bg-emerald-600 animate-ping shrink-0" />
              <span className="break-words">দক্ষিণাঞ্চলীয় খাঁটি উপকূলীয় ও সুন্দরবন অর্গানিক ভান্ডার</span>
              <span className="text-emerald-500 hidden sm:inline">•</span>
              <span className="text-emerald-800">POS Guaranteed Origin</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.18]">
              Southern Frontier Organic Specialties from{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-800 via-teal-800 to-amber-700">
                Paikgacha, Koyra & Sundarbans
              </span>
            </h1>

            {/* Sub-headline */}
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              100% non-perishable, transportable organic treasures: pure <strong>Khulisha flower honey</strong> in dark glass jars, 
              hygienic <strong>Dublar Char sun-dried fish</strong> in airtight vacuum pouches, authentic <strong>Paikgacha Chui Jhal stems</strong>, 
              wild <strong>Golpata Nalan syrup</strong>, and handwoven <strong>Hogla reed mats & natural cotton</strong>. Now shop <strong>560 products across 20 categories</strong> — including new <strong>Garments, Shoes, Bags, Sunglasses & Accessories, and Electronics</strong>, all at <strong>15% OFF</strong>.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                id="hero-shop-honey-btn"
                onClick={onExploreHoney}
                className="flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all active:scale-95 group"
              >
                <Sparkles className="w-4 h-4 text-amber-300 group-hover:rotate-12 transition-transform" />
                <span>Shop Sundarbans Honey</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                id="hero-view-shutki-btn"
                onClick={() => onExploreCategory('dublar-char-shutki')}
                className="flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-sm shadow-xs transition-all active:scale-95"
              >
                <Fish className="w-4 h-4 text-emerald-700" />
                <span>Dublar Char Shutki</span>
              </button>

              <button
                id="hero-view-chui-btn"
                onClick={() => onExploreCategory('coastal-spices-oil')}
                className="flex items-center gap-2 px-4 py-3 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 font-bold text-xs transition-all"
              >
                <Flame className="w-4 h-4 text-orange-600" />
                <span>Paikgacha Chui Jhal</span>
              </button>
            </div>

            {/* Micro Highlights Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200/80">
              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 border border-slate-100 shadow-2xs">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-900">560 Products • 20 Categories</div>
                  <div className="text-[11px] text-slate-500">New Garments, Shoes, Bags, Sunglasses & Electronics — 15% OFF</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 border border-slate-100 shadow-2xs">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center flex-shrink-0">
                  <Package className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-900">Vacuum Sealed</div>
                  <div className="text-[11px] text-slate-500">Odor & Dust Free</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 border border-slate-100 shadow-2xs">
                <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-900">Long Shelf Life</div>
                  <div className="text-[11px] text-slate-500">Courier Transportable</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 border border-slate-100 shadow-2xs">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center flex-shrink-0">
                  <Truck className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-900">COD Available</div>
                  <div className="text-[11px] text-slate-500">Paikgacha ৳40 • Khulna ৳80</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Hero Visual Feature Banner */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden shadow-xl border border-slate-200/80 bg-slate-950 group">
              {/* Main Banner Image */}
              <img
                src={heroHoneyImg}
                alt="Sundarbans Honey & Coastal Organic Specialties"
                referrerPolicy="no-referrer"
                className="w-full h-72 sm:h-88 object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

              {/* Floating Fresh Badge */}
              <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-emerald-800/95 backdrop-blur-xs text-white text-[10px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full shadow-md flex items-center gap-1.5 border border-emerald-600">
                <Leaf className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-300 shrink-0" />
                <span>Southern Frontier Signature</span>
              </div>

              <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-amber-400 text-slate-950 text-[10px] sm:text-xs font-extrabold px-2 sm:px-2.5 py-1 rounded-full shadow-md">
                100% Organic
              </div>

              {/* Banner Text Overlay */}
              <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-white">
                <div className="flex items-center gap-2 text-emerald-400 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-1">
                  <span>Sundarbans • Dublar Char • Paikgacha</span>
                </div>
                <h2 className="text-lg sm:text-2xl font-bold leading-tight mb-2">
                  Wild Khulisha Honey, Chui Jhal & Dublar Char Shutki
                </h2>
                <p className="text-xs text-slate-300 line-clamp-2 mb-3">
                  Collected directly from indigenous mouals, solar salt-curing stations, and native homestead spice groves.
                </p>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/15">
                  <div>
                    <span className="text-[11px] text-slate-300">Frontier specialties from</span>
                    <div className="text-base sm:text-lg font-extrabold text-amber-400">৳320 only</div>
                  </div>
                  <button
                    onClick={() => onExploreCategory('sundarbans-honey')}
                    className="min-h-[40px] px-3.5 sm:px-4 py-2 rounded-xl bg-white text-slate-950 font-bold text-xs hover:bg-emerald-400 hover:text-slate-950 transition-colors shadow-sm flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <span>View Catalog</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Quick mini-cards under the banner */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-3">
              <button
                onClick={() => onExploreCategory('golpata-palm-sweets')}
                className="p-2.5 sm:p-3 rounded-2xl bg-gradient-to-r from-amber-950 to-orange-950 text-white text-left shadow-sm hover:shadow-md transition-all flex items-center justify-between gap-1.5 border border-amber-900/50 min-w-0 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[11px] sm:text-xs text-amber-200 font-semibold truncate">Sundarbans Nectar</div>
                  <div className="text-xs sm:text-sm font-bold leading-snug break-words">Golpata Nalan Syrup</div>
                </div>
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 shrink-0" />
              </button>

              <button
                onClick={() => onExploreCategory('eco-crafts-mats')}
                className="p-2.5 sm:p-3 rounded-2xl bg-gradient-to-r from-teal-950 to-slate-950 text-white text-left shadow-sm hover:shadow-md transition-all flex items-center justify-between gap-1.5 border border-teal-900/50 min-w-0 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[11px] sm:text-xs text-teal-200 font-semibold truncate">Handwoven Craft</div>
                  <div className="text-xs sm:text-sm font-bold leading-snug break-words">Hogla Mats & Cotton</div>
                </div>
                <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-teal-300 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

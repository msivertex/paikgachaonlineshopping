import React from 'react';
import { Sparkles, ShieldCheck, CheckCircle2, PhoneCall, Leaf, Package, Sun } from 'lucide-react';
import { CategoryId } from '../types';

interface LocalSeafoodPromiseProps {
  onExploreOrganic: () => void;
}

export const LocalSeafoodPromise: React.FC<LocalSeafoodPromiseProps> = ({ onExploreOrganic }) => {
  return (
    <section className="py-12 bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-950 text-white relative overflow-hidden">
      {/* Decorative patterns */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-8 space-y-4 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/80 border border-emerald-700 text-emerald-300 text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Southern Frontier Organic Heritage • Paikgacha, Koyra, Sundarbans & Dublar Char</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-snug">
              Direct from Mouals, Salt-Curators & Coastal Farmers to Your Table
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              Every single product in our catalog is non-perishable, 100% natural, and packed in food-safe vacuum pouches, 
              UV-protective dark glass jars, or eco-friendly craft boxes. Enjoy guaranteed freshness, zero adulteration, 
              and authentic coastal nutrition delivered across Paikgacha (৳40), Khulna City, and Khulna, Bagerhat, Satkhira &amp; Jashore districts (৳80).
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2.5">
                <Leaf className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-xs font-semibold text-slate-200">100% Raw & Chemical Free</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2.5">
                <Package className="w-4 h-4 text-teal-400 flex-shrink-0" />
                <span className="text-xs font-semibold text-slate-200">Airtight & Vacuum Sealed</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2.5">
                <Sun className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span className="text-xs font-semibold text-slate-200">Pure Coastal Sun-Cured</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <button
              onClick={onExploreOrganic}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-400 hover:to-amber-400 text-slate-950 font-extrabold text-sm shadow-xl transition-all flex items-center justify-center gap-2 active:scale-98"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>Explore Frontier Catalog</span>
            </button>

            <a
              href="tel:+8801614261129"
              className="w-full py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all flex items-center justify-center gap-2 text-center"
            >
              <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
              <span>Frontier Hotline: +880 1614-261129</span>
            </a>
          </div>

        </div>
      </div>
    </section>
  );
};

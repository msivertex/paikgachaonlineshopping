import React from 'react';
import {
  X,
  ShieldCheck,
  Building2,
  MapPin,
  Truck,
  HeartHandshake,
  Award,
  ExternalLink,
  Fish,
  Sparkles,
} from 'lucide-react';
const MSI_VERTEX_LOGO = '/assets/aistudio/msi-vertex-logo_1b281246.png';
const POS_WEBSITE_LOGO = '/assets/aistudio/pos-website-logo_f8d18de4.png';

interface AboutUsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutUsModal: React.FC<AboutUsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-slate-100">
        
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 p-1 flex items-center justify-center border border-white/20">
              <Building2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="font-extrabold text-lg text-white">About Us & Corporate Heritage</h2>
              <p className="text-xs text-slate-300">
                Paikgacha Online Shopping &amp; MSI VERTEX
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto text-slate-700">
          
          {/* Dual Brand Identity Showcase */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            {/* Parent Company: MSI VERTEX */}
            <div className="flex flex-col items-center text-center p-3 bg-white rounded-xl border border-slate-100 shadow-2xs">
              <div className="h-24 flex items-center justify-center mb-2">
                <img
                  src={MSI_VERTEX_LOGO}
                  alt="MSI VERTEX - Identity • Vision • Victory"
                  className="h-24 w-auto object-contain"
                  loading="eager"
                />
              </div>
              <h3 className="font-extrabold text-sm text-slate-900">MSI VERTEX</h3>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                Parent Holding Company
              </p>
              <span className="inline-block text-[10px] bg-slate-900 text-amber-300 font-bold px-2 py-0.5 rounded-full mt-2">
                Identity • Vision • Victory
              </span>
            </div>

            {/* Regional Branch: POS */}
            <div className="flex flex-col items-center text-center p-3 bg-white rounded-xl border border-slate-100 shadow-2xs">
              <div className="h-24 flex items-center justify-center mb-2">
                <img
                  src={POS_WEBSITE_LOGO}
                  alt="Paikgacha Online Shopping"
                  className="h-20 w-auto object-contain"
                  loading="eager"
                />
              </div>
              <h3 className="font-extrabold text-sm text-slate-900">Paikgacha Online Shopping</h3>
              <p className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider mt-0.5">
                Official Regional Branch
              </p>
              <span className="inline-block text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full mt-2">
                Fast Sundarbans & Local Delivery
              </span>
            </div>
          </div>

          {/* Corporate Relationship Statement */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-emerald-600" />
              <span>A Sister Concern of MSI VERTEX</span>
            </h4>
            <p className="text-xs leading-relaxed text-slate-600">
              <strong>Paikgacha Online Shopping</strong> is the proud regional e-commerce wing and official sister concern of <strong>MSI VERTEX</strong>. Managed and operated under the strategic leadership, technology infrastructure, and rigorous quality standards of MSI VERTEX, Paikgacha Online Shopping is dedicated to bridging local producers, river fishermen, and traditional craftsmen directly with consumers.
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              Rooted in the principles of <em>Identity • Vision • Victory</em>, MSI VERTEX empowers POS to provide seamless digital ordering, swift regional doorstep delivery across all 10 unions of Paikgacha, and secure Cash on Delivery services.
            </p>
          </div>

          {/* Key Commitments & Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                <Fish className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-bold text-emerald-950">100% Authentic Coastal Harvest</h5>
              <p className="text-[11px] text-emerald-800 leading-snug">
                Directly sourced Sundarbans honey, Dublar Char dried fish (shutki), Paikgacha Chui Jhal, Golpata sweets, and eco crafts with zero chemical preservatives.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-bold text-slate-900">Dedicated Logistics</h5>
              <p className="text-[11px] text-slate-600 leading-snug">
                Own delivery riders covering Sadar, Kapilmuni, Chandkhali, Gadaipur, and all remote unions.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1.5">
              <div className="w-7 h-7 rounded-lg bg-amber-600 text-white flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-bold text-amber-950">Backed by MSI VERTEX</h5>
              <p className="text-[11px] text-amber-800 leading-snug">
                Institutional governance, customer-first refunds, and reliable e-commerce excellence.
              </p>
            </div>
          </div>

          {/* Corporate Office & Regional Hub */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <MapPin className="w-4 h-4" />
              <span>Paikgacha Operational Hub & Contact</span>
            </div>
            <p className="text-xs text-slate-300">
              <strong>Regional Address:</strong> Paikgacha Bazar Main Road, Paikgacha, Khulna-9280, Bangladesh
            </p>
            <p className="text-xs text-slate-300">
              <strong>Hotline & WhatsApp:</strong> +880 1614-261129 • <strong>Email:</strong> paikgachaonlineshopping@gmail.com
            </p>
            <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
              Managed & Operated by <strong>MSI VERTEX</strong> • All Rights Reserved.
            </p>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <div className="text-[11px] text-slate-500 font-medium">
            MSI VERTEX — Identity • Vision • Victory
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

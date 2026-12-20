import React, { useEffect } from 'react';
import {
  X,
  ArrowLeft,
  Building2,
  MapPin,
  Truck,
  HeartHandshake,
  Award,
  Fish,
  Globe,
  Phone,
  Mail,
} from 'lucide-react';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const MSI_VERTEX_LOGO = '/assets/aistudio/msi-vertex-logo_1b281246.png';
const POS_WEBSITE_LOGO = '/assets/aistudio/pos-website-logo_f8d18de4.png';

interface AboutUsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutUsModal: React.FC<AboutUsModalProps> = ({ isOpen, onClose }) => {
  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id="about-us-modal"
      className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-us-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[calc(100dvh-1rem)] sm:max-h-[90dvh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col">
        {/* Sticky Header with 44px Back & Close Buttons */}
        <div className="sticky top-0 z-20 px-3 py-3 sm:px-6 sm:py-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 text-white flex items-center justify-between gap-2 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              id="back-about-us-modal-btn"
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/15 cursor-pointer shrink-0"
              aria-label="Back to store"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-10 h-10 rounded-2xl bg-white/10 p-1 hidden sm:flex items-center justify-center border border-white/20 shrink-0">
              <Building2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <h2 id="about-us-modal-title" className="font-extrabold text-sm sm:text-lg text-white leading-tight break-words">
                About Us &amp; Corporate Heritage
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                Paikgacha Online Shopping &amp; MSI VERTEX
              </p>
            </div>
          </div>
          <button
            id="close-about-us-modal-btn"
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/15 cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-8 space-y-6 flex-1 min-h-0 overflow-y-auto overscroll-contain text-slate-700">
          {/* Dual Brand Identity Showcase (Both Logos) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            {/* Parent Company: MSI VERTEX */}
            <div className="flex flex-col items-center text-center p-4 bg-white rounded-xl border border-slate-200/80 shadow-2xs">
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
              <p className="text-[11px] font-bold text-amber-700 mt-1.5">
                Identity • Vision • Victory
              </p>
            </div>

            {/* Official Regional Branch: Paikgacha Online Shopping */}
            <div className="flex flex-col items-center text-center p-4 bg-white rounded-xl border border-slate-200/80 shadow-2xs">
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
              <p className="text-[11px] font-semibold text-slate-500 mt-1.5">
                Sundarbans &amp; Coastal Marketplace
              </p>
            </div>
          </div>

          {/* Corporate Relationship Statement */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-emerald-600" />
              <span>A Sister Concern of MSI VERTEX</span>
            </h4>
            <p className="text-xs leading-relaxed text-slate-600">
              <strong>Paikgacha Online Shopping</strong> is the proud regional e-commerce wing and
              official sister concern of <strong>MSI VERTEX</strong>. Managed and operated under the
              strategic leadership, technology infrastructure, and rigorous quality standards of MSI
              VERTEX, Paikgacha Online Shopping bridges Sundarbans honey collectors, river
              fishermen, coastal farmers, and heritage artisans directly with households across
              Paikgacha and the Khulna region.
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              Rooted in the principles of <em>Identity • Vision • Victory</em>, MSI VERTEX empowers
              our regional hub to deliver authentic coastal harvests, verified packaging, and
              dependable Cash on Delivery service.
            </p>
          </div>

          {/* 3 Pillars: 100% Authentic Catch / Dedicated Logistics / Backed by MSI VERTEX */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                <Fish className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-bold text-emerald-950">100% Authentic Catch</h5>
              <p className="text-[11px] text-emerald-800 leading-snug">
                Direct Sundarbans honey, Dublar Char dried fish, fresh crab &amp; sea fish, Chui
                Jhal, ghee, and coastal produce with zero chemical adulteration.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-bold text-slate-900">Dedicated Logistics</h5>
              <p className="text-[11px] text-slate-600 leading-snug">
                Own delivery riders covering Paikgacha Zero Point, Kapilmuni, Chandkhali, Gadaipur,
                all 10 unions, and regional Khulna couriers.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1.5">
              <div className="w-7 h-7 rounded-lg bg-amber-600 text-white flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-bold text-amber-950">Backed by MSI VERTEX</h5>
              <p className="text-[11px] text-amber-800 leading-snug">
                Institutional governance, transparent pricing, customer-first support, and reliable
                e-commerce excellence.
              </p>
            </div>
          </div>

          {/* Paikgacha Operational Hub & Contact Block */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <MapPin className="w-4 h-4" />
              <span>Paikgacha Operational Hub &amp; Contact</span>
            </div>
            <div className="space-y-1.5 text-xs text-slate-300">
              <p>
                <strong className="text-white">Main Hub Address:</strong> Paikgacha Zero Point,
                Paikgacha, Khulna-9280, Bangladesh
              </p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <strong className="text-white">Hotline &amp; WhatsApp:</strong> +880 1614-261129
                </span>
              </p>
              <p className="flex items-start gap-1.5">
                <Mail className="w-3.5 h-3.5 text-teal-400 flex-shrink-0 mt-0.5" />
                <span className="break-all">
                  <strong className="text-white">Email:</strong> paikgachaonlineshopping@gmail.com
                </span>
              </p>
              <p className="flex items-start gap-1.5">
                <Globe className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                <span className="break-all">
                  <strong className="text-white">Official Website:</strong>{' '}
                  <a
                    href="https://paikgachaonlineshopping.vercel.app/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2 break-all"
                  >
                    https://paikgachaonlineshopping.vercel.app/
                  </a>
                </span>
              </p>
            </div>
            <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-800">
              Managed &amp; Operated by <strong className="text-white">MSI VERTEX</strong> • All
              Rights Reserved.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="text-[11px] text-slate-500 font-medium">
            MSI VERTEX — Identity • Vision • Victory
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

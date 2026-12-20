import React, { useEffect } from 'react';
import { X, ArrowLeft, Download, Building2, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const POS_WEBSITE_LOGO = '/assets/aistudio/pos-website-logo_f8d18de4.png';
const MSI_VERTEX_LOGO = '/assets/aistudio/msi-vertex-logo_1b281246.png';

interface AdminBrandLogosModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminBrandLogosModal: React.FC<AdminBrandLogosModalProps> = ({
  isOpen,
  onClose,
}) => {
  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id="admin-brand-logos-modal"
      className="fixed inset-0 z-50 overflow-hidden bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-brand-logos-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[calc(100dvh-1rem)] sm:max-h-[90dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 shrink-0 bg-slate-950 text-white px-3.5 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2.5 border-b border-slate-800">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Back to Command Center"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex-1">
              <h2 id="admin-brand-logos-title" className="text-sm sm:text-base font-extrabold tracking-tight break-words">
                Official Brand Logos &amp; Identity Assets
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 truncate">
                Paikgacha Online Shopping &amp; MSI VERTEX • Active Assets
              </p>
            </div>
          </div>
          <button
            id="close-brand-logos-modal-btn"
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close Brand Logos"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 bg-slate-50">
          {/* Website Logo: POS */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-emerald-700" />
                <span className="text-xs font-extrabold text-slate-900">
                  POS Website Logo
                </span>
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Active
              </span>
            </div>

            <div className="p-6 bg-white flex items-center justify-center min-h-[176px] border-b border-slate-100">
              <img
                src={POS_WEBSITE_LOGO}
                alt="Paikgacha Online Shopping Official Logo"
                referrerPolicy="no-referrer"
                className="max-h-32 w-auto object-contain"
              />
            </div>

            <div className="p-4 bg-slate-950 flex items-center justify-center min-h-[96px] border-b border-slate-200">
              <div className="bg-white px-4 py-2 rounded-xl">
                <img
                  src={POS_WEBSITE_LOGO}
                  alt="Paikgacha Online Shopping Logo Dark Surface Preview"
                  referrerPolicy="no-referrer"
                  className="h-12 w-auto object-contain"
                />
              </div>
            </div>

            <div className="p-4 space-y-3 text-xs text-slate-600 flex-1 flex flex-col justify-between">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">Paikgacha Online Shopping</p>
                <p className="text-[11px] text-slate-500">
                  Used across storefront header, sidebar navigation, dark footer, and customer invoices.
                </p>
                <p className="text-[11px] font-mono text-slate-500 truncate pt-1">
                  {POS_WEBSITE_LOGO}
                </p>
              </div>
              <a
                href={POS_WEBSITE_LOGO}
                download="paikgacha-online-shopping-logo.png"
                className="w-full py-2 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download POS Logo</span>
              </a>
            </div>
          </div>

          {/* Institution Logo: MSI VERTEX */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-slate-800" />
                <span className="text-xs font-extrabold text-slate-900">
                  MSI VERTEX Institution Logo
                </span>
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Active
              </span>
            </div>

            <div className="p-6 bg-white flex items-center justify-center min-h-[176px] border-b border-slate-100">
              <img
                src={MSI_VERTEX_LOGO}
                alt="MSI VERTEX - Identity • Vision • Victory"
                referrerPolicy="no-referrer"
                className="max-h-32 w-auto object-contain"
              />
            </div>

            <div className="p-4 bg-slate-950 flex items-center justify-center min-h-[96px] border-b border-slate-200">
              <div className="bg-white px-4 py-2 rounded-xl">
                <img
                  src={MSI_VERTEX_LOGO}
                  alt="MSI VERTEX Logo Dark Surface Preview"
                  referrerPolicy="no-referrer"
                  className="h-12 w-auto object-contain"
                />
              </div>
            </div>

            <div className="p-4 space-y-3 text-xs text-slate-600 flex-1 flex flex-col justify-between">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">
                  MSI VERTEX — Identity • Vision • Victory
                </p>
                <p className="text-[11px] text-slate-500">
                  Parent holding company mark shown in the corporate heritage modal and footer block.
                </p>
                <p className="text-[11px] font-mono text-slate-500 truncate pt-1">
                  {MSI_VERTEX_LOGO}
                </p>
              </div>
              <a
                href={MSI_VERTEX_LOGO}
                download="msi-vertex-logo.png"
                className="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download MSI VERTEX Logo</span>
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <span className="text-[11px] sm:text-xs text-slate-500 break-words">
            Both official brand marks are live and synchronized across the storefront.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

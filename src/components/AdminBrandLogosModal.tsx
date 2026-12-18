import React from 'react';
import { X, Download, Building2, ShoppingBag, CheckCircle2 } from 'lucide-react';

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
  if (!isOpen) return null;

  return (
    <div
      id="admin-brand-logos-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-brand-logos-title"
    >
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div>
            <h2 id="admin-brand-logos-title" className="text-base font-extrabold tracking-tight">
              Official Brand Logos &amp; Identity Assets
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Paikgacha Online Shopping &amp; MSI VERTEX • Active Storefront Assets
            </p>
          </div>
          <button
            id="close-brand-logos-modal-btn"
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close Brand Logos"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50">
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
        <div className="px-6 py-3.5 bg-white border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Both official brand marks are live and synchronized across the storefront.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Facebook,
  MessageSquare,
  Instagram,
  Youtube,
  Send,
  CheckCircle2,
  ShieldCheck,
  Building2,
  ArrowRight,
} from 'lucide-react';
import { Category, CategoryId } from '../types';
import { CATEGORIES } from '../data/products';
import { BrandLogo } from './BrandLogo';
import type { TrustPageId } from './TrustPolicyPage';

const MSI_VERTEX_LOGO = '/assets/aistudio/msi-vertex-logo_1b281246.png';

interface FooterProps {
  categories?: Category[];
  onSelectCategory: (cat: CategoryId) => void;
  onOpenAboutUs?: () => void;
  onOpenAdmin?: () => void;
  onOpenTrustPage?: (page: TrustPageId) => void;
}

export const Footer: React.FC<FooterProps> = ({
  categories = CATEGORIES,
  onSelectCategory,
  onOpenAboutUs,
  onOpenAdmin,
  onOpenTrustPage,
}) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setTimeout(() => {
        setNewsletterEmail('');
      }, 2000);
    }
  };

  return (
    <footer
      id="main-footer"
      className="bg-slate-950 text-slate-300 pt-12 pb-8 border-t border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Main Dark Footer Grid: Brand, All 15 Product Categories, Contact & Newsletter */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-10">
          {/* Column 1: POS Logo & Brand Info */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center gap-2.5">
              <BrandLogo variant="footer" />
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Paikgacha Online Shopping is the premier coastal e-commerce platform for Sundarbans and
              Southern Frontier specialties — bringing raw forest honey, Dublar Char sun-dried fish,
              fresh coastal crab &amp; sea fish, native Paikgacha Chui Jhal, organic rice, ghee,
              pickles, clay earthenware, and artisan sea salts directly from local producers to your
              doorstep.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-2 pt-1">
              <a
                id="footer-facebook-link"
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-emerald-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-800"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>

              <a
                id="footer-whatsapp-link"
                href="https://wa.me/8801614261129?text=Hello%20Paikgacha%20Online%20Shopping"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-emerald-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-800"
                aria-label="WhatsApp Chat"
              >
                <MessageSquare className="w-4 h-4" />
              </a>

              <a
                id="footer-instagram-link"
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-emerald-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-800"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>

              <a
                id="footer-youtube-link"
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-emerald-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-800"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: PRODUCT CATEGORIES (All 15 categories cleanly in 2 sub-columns) */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">
              PRODUCT CATEGORIES
            </h3>
            <ul
              id="footer-product-categories-list"
              className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs"
            >
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.id);
                      document
                        .getElementById('products-section')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="text-slate-400 hover:text-emerald-400 transition-colors text-left cursor-pointer leading-snug"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: CONTACT & STORE ADDRESS + Newsletter Join */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">
              CONTACT &amp; STORE ADDRESS
            </h3>

            <div className="space-y-2.5 text-xs text-slate-300">
              {/* Hotline */}
              <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
                <Phone className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[11px]">
                    Direct Phone &amp; Order Hotline:
                  </span>
                  <a
                    id="footer-phone-link"
                    href="tel:+8801614261129"
                    className="font-bold text-emerald-400 hover:text-emerald-300 text-sm transition-colors"
                  >
                    +880 1614-261129
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
                <Mail className="w-4 h-4 text-teal-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[11px]">Official Email Support:</span>
                  <a
                    id="footer-email-link"
                    href="mailto:paikgachaonlineshopping@gmail.com"
                    className="font-bold text-white hover:text-teal-300 transition-colors break-all"
                  >
                    paikgachaonlineshopping@gmail.com
                  </a>
                </div>
              </div>

              {/* Main Hub Address */}
              <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
                <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[11px]">Main Hub:</span>
                  <span className="font-semibold text-white">
                    Paikgacha Zero Point, Paikgacha, Khulna-9280, Bangladesh
                  </span>
                </div>
              </div>
            </div>

            {/* Newsletter Subscription */}
            <div className="pt-2">
              <span className="text-xs font-semibold text-slate-400 block mb-1.5">
                Join Newsletter for Sundarbans Honey, Shutki &amp; Coastal Harvest Updates:
              </span>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Join</span>
                </button>
              </form>
              {newsletterSubscribed && (
                <div className="flex items-center gap-1 text-[11px] text-emerald-400 mt-1 font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Subscribed! You will receive our coastal harvest offers.</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Parent Company MSI VERTEX Block */}
        <div className="pt-8 pb-6 border-t border-slate-800/80">
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-5">
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              <div className="p-2 bg-white rounded-2xl border border-slate-700/60 flex-shrink-0 shadow-sm">
                <img
                  src={MSI_VERTEX_LOGO}
                  alt="MSI VERTEX - Identity • Vision • Victory"
                  className="h-16 md:h-20 w-auto object-contain"
                  loading="eager"
                />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h4 className="text-sm font-extrabold text-white tracking-wide">MSI VERTEX</h4>
                  <span className="text-[11px] text-amber-300 font-bold">
                    Identity • Vision • Victory
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    · Parent Holding Company
                  </span>
                </div>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  Paikgacha Online Shopping is an official regional e-commerce branch and sister
                  concern of MSI VERTEX, dedicated to bringing authentic Sundarbans &amp; coastal
                  products directly to your doorstep.
                </p>
              </div>
            </div>

            {onOpenAboutUs && (
              <button
                id="about-msi-vertex-pos-btn"
                type="button"
                onClick={onOpenAboutUs}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all border border-slate-700 flex items-center gap-1.5 flex-shrink-0 cursor-pointer shadow-xs"
              >
                <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>About MSI VERTEX &amp; POS</span>
                <ArrowRight className="w-3 h-3 text-slate-400" />
              </button>
            )}
          </div>
        </div>

        {/* Policies & Customer Trust Links Bar */}
        <div
          id="footer-policy-links-bar"
          className="py-4 border-t border-slate-800/70 flex flex-wrap items-center justify-center sm:justify-between gap-3 text-xs"
        >
          <span className="text-slate-400 font-semibold">
            Policies &amp; Help (নীতিমালা ও সহায়তা):
          </span>
          <nav
            aria-label="Customer Policies and FAQ"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          >
            {(
              [
                { id: 'privacy', label: 'Privacy Policy', hash: '#/privacy' },
                { id: 'terms', label: 'Terms & Conditions', hash: '#/terms' },
                { id: 'return-refund', label: 'Return & Refund Policy', hash: '#/return-refund' },
                { id: 'faq', label: 'FAQ', hash: '#/faq' },
              ] as const
            ).map((item) => (
              <a
                key={item.id}
                id={`footer-${item.id}-link`}
                href={item.hash}
                onClick={(e) => {
                  if (onOpenTrustPage) {
                    e.preventDefault();
                    onOpenTrustPage(item.id);
                  }
                }}
                className="text-slate-300 hover:text-emerald-400 font-semibold transition-colors cursor-pointer"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Bottom Copyright & Admin Bar */}
        <div className="pt-5 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span>© {new Date().getFullYear()} Paikgacha Online Shopping. All rights reserved.</span>
            {onOpenAdmin && (
              <>
                <span className="text-slate-700">•</span>
                <button
                  id="footer-admin-entry-btn"
                  type="button"
                  onClick={onOpenAdmin}
                  className="text-slate-400 hover:text-emerald-400 font-semibold transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Admin</span>
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span className="text-slate-400">
              Payment Methods: Cash on Delivery • bKash • Nagad • Rocket
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

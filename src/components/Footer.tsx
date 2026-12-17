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
  Fish,
  ShieldCheck,
  Truck,
  Heart,
  Building2,
  ArrowRight,
} from 'lucide-react';
import { CategoryId } from '../types';
import { CATEGORIES } from '../data/products';
import { BrandLogo } from './BrandLogo';
const MSI_VERTEX_LOGO = '/assets/aistudio/msi-vertex-logo_1b281246.png';

interface FooterProps {
  onSelectCategory: (cat: CategoryId) => void;
  onOpenAboutUs?: () => void;
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onOpenAboutUs,
  onOpenAdmin,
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
    <footer id="main-footer" className="bg-slate-950 text-slate-300 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Top Feature Bar inside footer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-10 border-b border-slate-800 text-slate-200">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-emerald-950 text-emerald-400 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">100% Raw Forest Organic</h4>
              <p className="text-[11px] text-slate-400">Sundarbans & Dublar Char Origin</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-teal-950 text-teal-400 flex items-center justify-center flex-shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Easy-to-Ship Transport</h4>
              <p className="text-[11px] text-slate-400">Vacuum packed & dark glass bottled</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-amber-950 text-amber-400 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Cash on Delivery</h4>
              <p className="text-[11px] text-slate-400">Paikgacha (৳40) &amp; Khulna Region (৳80)</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-purple-950 text-purple-400 flex items-center justify-center flex-shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Direct Phone Support</h4>
              <p className="text-[11px] text-slate-400">+880 1614-261129</p>
            </div>
          </div>
        </div>

        {/* Main Footer Links & Contact Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 py-10">
          
          {/* Brand Info */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <BrandLogo variant="footer" />
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Paikgacha Online Shopping is the premier e-commerce source for Southern Frontier Organic Specialties. 
              We deliver pure Khulisha flower honey, vacuum-sealed Dublar Char sun-dried fish, fresh Chui Jhal stems, 
              Golpata Nalan syrup, and artisan Hogla mats straight from the coastal frontier to your doorstep.
            </p>

            {/* Social Media Links */}
            <div className="flex items-center gap-2 pt-2">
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

          {/* Quick Category Navigation */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Product Categories
            </h3>
            <ul className="space-y-2 text-xs">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => {
                      onSelectCategory(cat.id);
                      document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="text-slate-400 hover:text-emerald-400 transition-colors text-left"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information (Phone, Email, Address as requested) */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Contact & Store Address
            </h3>

            <div className="space-y-2.5 text-xs text-slate-300">
              {/* Phone */}
              <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <Phone className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[11px]">Direct Phone & Order Hotline:</span>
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
              <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <Mail className="w-4 h-4 text-teal-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[11px]">Official Email Support:</span>
                  <a
                    id="footer-email-link"
                    href="mailto:paikgachaonlineshopping@gmail.com"
                    className="font-bold text-white hover:text-teal-300 transition-colors"
                  >
                    paikgachaonlineshopping@gmail.com
                  </a>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[11px]">Main Office & Hub:</span>
                  <span className="font-semibold text-white">
                    Paikgacha, Khulna, 9280, Bangladesh
                  </span>
                </div>
              </div>
            </div>

            {/* Newsletter Subscription */}
            <div className="pt-2">
              <span className="text-xs font-semibold text-slate-400 block mb-1.5">
                Subscribe for Sundarbans Honey, Shutki & Coastal Harvest Offers:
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
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Join</span>
                </button>
              </form>
              {newsletterSubscribed && (
                <div className="flex items-center gap-1 text-[11px] text-emerald-400 mt-1 font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Subscribed! You will receive Sundarbans honey, shutki & coastal organic deal updates.</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Parent Company MSI VERTEX Integration */}
        <div className="pt-8 pb-4 border-t border-slate-800/80">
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
                  <span className="text-[10px] bg-slate-800 text-amber-300 font-bold px-2.5 py-0.5 rounded-full border border-slate-700">
                    Identity • Vision • Victory
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">Parent Company</span>
                </div>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  POS is an official regional e-commerce branch of MSI VERTEX, dedicated to bringing authentic local & Sundarbans products to your doorstep.
                </p>
              </div>
            </div>

            {onOpenAboutUs && (
              <button
                type="button"
                onClick={onOpenAboutUs}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all border border-slate-700 flex items-center gap-1.5 flex-shrink-0 cursor-pointer shadow-xs"
              >
                <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>About MSI VERTEX & POS</span>
                <ArrowRight className="w-3 h-3 text-slate-400" />
              </button>
            )}
          </div>
        </div>

        {/* Coverage areas pill list */}
        <div className="py-4 border-t border-slate-800 text-[11px] text-slate-500">
          <span className="font-bold text-slate-400 mr-2">Delivery Coverage &amp; Charges:</span>
          <span>Paikgacha Pourashava/Sadar &amp; 10 Unions — Haridhali, Kapilmuni, Lata, Deluti, Soladana, Lashkar, Gadaipur, Raruli, Chandkhali, Garaikhali (৳40) • Khulna City &amp; Khulna, Bagerhat, Satkhira, Jashore Districts (৳80)</span>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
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
            <span className="text-slate-400">Payment Methods: Cash on Delivery • bKash • Nagad • Rocket</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

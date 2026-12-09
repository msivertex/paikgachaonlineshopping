import React, { useState } from 'react';
import {
  X,
  User,
  Phone,
  Mail,
  MapPin,
  Lock,
  CheckCircle2,
  Package,
  LogOut,
  Sparkles,
  Eye,
  EyeOff,
  Home,
  Printer,
  FileText,
} from 'lucide-react';
import { UserProfile, OrderDetails } from '../types';
import { PAIKGACHA_UNIONS } from '../data/products';
import { InvoiceModal } from './InvoiceModal';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
  onLogin: (profile: UserProfile) => void;
  onLogout: () => void;
  orders: OrderDetails[];
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  onLogin,
  onLogout,
  orders,
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  
  // Form fields
  const [name, setName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [unionArea, setUnionArea] = useState(PAIKGACHA_UNIONS[0]);
  const [address, setAddress] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedOrderToPrint, setSelectedOrderToPrint] = useState<OrderDetails | null>(null);

  if (!isOpen) return null;

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (activeTab === 'login') {
      if (!phoneOrEmail.trim()) {
        setErrorMsg('Please enter your mobile number or email address.');
        return;
      }
      if (!password.trim()) {
        setErrorMsg('Please enter your password.');
        return;
      }

      const isEmail = phoneOrEmail.includes('@');
      const profile: UserProfile = {
        name: name.trim() || (isEmail ? phoneOrEmail.split('@')[0] : `Customer (${phoneOrEmail.slice(-4)})`),
        phone: isEmail ? '+880 1614-261129' : phoneOrEmail.trim(),
        email: isEmail ? phoneOrEmail.trim() : `${phoneOrEmail.replace(/[^0-9]/g, '') || 'user'}@paikgachashopping.com`,
        unionArea: unionArea || PAIKGACHA_UNIONS[0],
        address: address.trim() || 'Paikgacha Sadar, Khulna',
      };
      onLogin(profile);
    } else {
      // Registration
      if (!name.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (!phoneOrEmail.trim()) {
        setErrorMsg('Please enter your mobile number or email address.');
        return;
      }
      if (!address.trim()) {
        setErrorMsg('Please enter your delivery address in Paikgacha / Khulna.');
        return;
      }
      if (!password.trim()) {
        setErrorMsg('Please choose a password.');
        return;
      }

      const isEmail = phoneOrEmail.includes('@');
      const newProfile: UserProfile = {
        name: name.trim(),
        phone: isEmail ? '+880 1614-261129' : phoneOrEmail.trim(),
        email: isEmail ? phoneOrEmail.trim() : `${phoneOrEmail.replace(/[^0-9]/g, '') || 'user'}@paikgachashopping.com`,
        unionArea,
        address: address.trim(),
      };
      onLogin(newProfile);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-slate-100">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-emerald-50 via-teal-50 to-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-xs">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-base">
                {user ? 'Customer Dashboard' : activeTab === 'login' ? 'Customer Login' : 'Register New Account'}
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">
                {user ? `Welcome back, ${user.name}` : 'Paikgacha Online Shopping (POS)'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors border border-slate-200"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* User Logged In View */}
        {user ? (
          <div className="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            {/* Profile Info Card */}
            <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Verified Customer
                  </span>
                  <h3 className="font-extrabold text-emerald-950 text-base mt-1">{user.name}</h3>
                </div>
                <button
                  onClick={onLogout}
                  className="px-3 py-1.5 rounded-xl bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 text-xs font-bold flex items-center gap-1 transition-colors shadow-2xs"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>

              <div className="pt-2 border-t border-emerald-200/60 text-xs text-slate-700 space-y-1">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{user.phone}</span>
                </div>
                {user.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{user.email}</span>
                  </div>
                )}
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700 mt-0.5 flex-shrink-0" />
                  <span>{user.unionArea}, {user.address}</span>
                </div>
              </div>
            </div>

            {/* Order History */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Recent Orders ({orders.length})</span>
                </h4>
                {orders.length > 0 && (
                  <span className="text-[11px] font-semibold text-emerald-700">All Saved</span>
                )}
              </div>

              {orders.length === 0 ? (
                <div className="text-center py-6 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
                  <Package className="w-6 h-6 text-slate-300 mx-auto mb-1" />
                  <span>No orders placed in this browser session yet.</span>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {orders.map((o) => (
                    <div
                      key={o.orderId}
                      className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-200 text-xs space-y-1.5 transition-colors"
                    >
                      <div className="flex justify-between items-center font-bold text-slate-900">
                        <span className="font-mono text-emerald-800">{o.orderId}</span>
                        <span className="text-emerald-700 font-extrabold text-sm">৳{o.total}</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-500 text-[11px]">
                        <span>{o.createdAt}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold text-[10px]">
                            {o.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedOrderToPrint(o)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
                            title="Print or Download PDF Invoice"
                          >
                            <FileText className="w-3 h-3 text-emerald-700" />
                            <span>PDF / Print</span>
                          </button>
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-600 truncate pt-1 border-t border-slate-200/60">
                        {o.items.map((it) => `${it.product.title} (${it.quantity}x)`).join(', ')}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-bold transition-all shadow-md active:scale-98"
            >
              Continue Shopping in Paikgacha
            </button>
          </div>
        ) : (
          /* Login / Signup Tabs Form */
          <div className="p-5 sm:p-6 space-y-4">
            {/* Tab switchers */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('login');
                  setErrorMsg('');
                }}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  activeTab === 'login'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Login (লগইন)
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signup');
                  setErrorMsg('');
                }}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  activeTab === 'signup'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Register (নিবন্ধন)
              </button>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {/* Full Name for Registration */}
              {activeTab === 'signup' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Full Name (আপনার নাম) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>
                </div>
              )}

              {/* Single Unified Mobile Number or Email Address Field */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mobile Number or Email Address (মোবাইল নম্বর অথবা ইমেইল) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={phoneOrEmail}
                    onChange={(e) => setPhoneOrEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Registration: Delivery Address in Paikgacha / Khulna */}
              {activeTab === 'signup' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Union / Area in Paikgacha (ইউনিয়ন / এলাকা)
                    </label>
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <select
                        value={unionArea}
                        onChange={(e) => setUnionArea(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
                      >
                        {PAIKGACHA_UNIONS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Delivery Address (গ্রাম / রোড / বাড়ি / ল্যান্ডমার্ক) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Home className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Password (পাসওয়ার্ড) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all mt-2 active:scale-98 cursor-pointer"
              >
                {activeTab === 'login' ? 'Login to Account' : 'Complete Registration'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Invoice Modal for reprinting past orders */}
      {selectedOrderToPrint && (
        <InvoiceModal
          isOpen={Boolean(selectedOrderToPrint)}
          onClose={() => setSelectedOrderToPrint(null)}
          order={selectedOrderToPrint}
          autoPrint={true}
        />
      )}
    </div>
  );
};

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
  FileText,
  KeyRound,
  Clock,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import { UserProfile, OrderDetails } from '../types';
import { PAIKGACHA_UNIONS } from '../data/products';
import { InvoiceModal } from './InvoiceModal';
import {
  isValidEmailAddress,
  sendForgotPasswordOtp,
  sha256Hex,
  verifyForgotPasswordOtp,
} from '../utils/emailjsService';

const PASSWORD_HASH_STORAGE_KEY = 'pos_customer_pwd_hashes';

function readStoredPasswordHashes(): Record<string, string> {
  try {
    const raw = localStorage.getItem(PASSWORD_HASH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function saveStoredPasswordHash(accountKey: string, hash: string): void {
  try {
    const current = readStoredPasswordHashes();
    current[accountKey.trim().toLowerCase()] = hash;
    localStorage.setItem(PASSWORD_HASH_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // ignore storage errors
  }
}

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
  const [activeTab, setActiveTab] = useState<'login' | 'signup' | 'forgot'>('login');
  
  // Form fields
  const [name, setName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [unionArea, setUnionArea] = useState(PAIKGACHA_UNIONS[0]);
  const [address, setAddress] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [selectedOrderToPrint, setSelectedOrderToPrint] = useState<OrderDetails | null>(null);

  // Forgot Password OTP (5-minute validity) states
  const [resetEmail, setResetEmail] = useState('');
  const [resetCustomerName, setResetCustomerName] = useState('');
  const [resetOtpCode, setResetOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [otpStep, setOtpStep] = useState<'request' | 'verify'>('request');
  const [otpExpiresAt, setOtpExpiresAt] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  React.useEffect(() => {
    if (!otpExpiresAt || otpStep !== 'verify') {
      setRemainingSeconds(0);
      return;
    }

    const updateTimer = () => {
      const diff = Math.max(0, Math.ceil((otpExpiresAt - Date.now()) / 1000));
      setRemainingSeconds(diff);
    };

    updateTimer();
    const timer = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(timer);
  }, [otpExpiresAt, otpStep]);

  if (!isOpen) return null;

  const formatCountdown = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleRequestResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!isValidEmailAddress(resetEmail)) {
      setErrorMsg('Please enter a valid email address to receive your OTP code.');
      return;
    }

    setIsSendingOtp(true);
    try {
      const result = await sendForgotPasswordOtp({
        email: resetEmail,
        customerName: resetCustomerName.trim() || undefined,
      });
      setOtpExpiresAt(result.expiresAt);
      setOtpStep('verify');
      setResetOtpCode('');
      setSuccessMsg(
        `A 6-digit OTP has been sent to ${resetEmail.trim()}. It is valid for ${result.validMinutes} minutes.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Could not send OTP email: ${err.message}`
          : 'Failed to send OTP email. Please check your email address and try again.'
      );
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (newPassword.trim().length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }

    setIsVerifyingOtp(true);
    try {
      const verification = await verifyForgotPasswordOtp({
        email: resetEmail,
        otpCode: resetOtpCode,
      });

      if (!verification.valid) {
        setErrorMsg(verification.reason || 'Invalid or expired OTP code.');
        return;
      }

      const pwdHash = await sha256Hex(`${resetEmail.trim().toLowerCase()}:${newPassword}`);
      saveStoredPasswordHash(resetEmail, pwdHash);

      setPhoneOrEmail(resetEmail.trim());
      setPassword('');
      setResetOtpCode('');
      setNewPassword('');
      setConfirmNewPassword('');
      setOtpStep('request');
      setOtpExpiresAt(null);
      setActiveTab('login');
      setSuccessMsg('Password reset successful! You can now log in with your new password.');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (activeTab === 'login') {
      if (!phoneOrEmail.trim()) {
        setErrorMsg('Please enter your mobile number or email address.');
        return;
      }
      if (!password.trim()) {
        setErrorMsg('Please enter your password.');
        return;
      }

      const accountKey = phoneOrEmail.trim().toLowerCase();
      const storedHashes = readStoredPasswordHashes();
      if (storedHashes[accountKey]) {
        const enteredHash = await sha256Hex(`${accountKey}:${password}`);
        if (enteredHash !== storedHashes[accountKey]) {
          setErrorMsg('Incorrect password for this account. Use Forgot Password to reset.');
          return;
        }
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
    } else if (activeTab === 'signup') {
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

      const accountKey = phoneOrEmail.trim().toLowerCase();
      const pwdHash = await sha256Hex(`${accountKey}:${password}`);
      saveStoredPasswordHash(accountKey, pwdHash);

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
                {user
                  ? 'Customer Dashboard'
                  : activeTab === 'forgot'
                  ? 'Reset Password (OTP)'
                  : activeTab === 'login'
                  ? 'Customer Login'
                  : 'Register New Account'}
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">
                {user ? `Welcome back, ${user.name}` : 'Paikgacha Online Shopping'}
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
          /* Login / Signup / Forgot Password OTP Forms */
          <div className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto">
            {activeTab !== 'forgot' ? (
              <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('login');
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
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
                    setSuccessMsg('');
                  }}
                  className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    activeTab === 'signup'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Register (নিবন্ধন)
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('login');
                  setOtpStep('request');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Login</span>
              </button>
            )}

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {activeTab === 'forgot' ? (
              otpStep === 'request' ? (
                <form onSubmit={handleRequestResetOtp} className="space-y-3">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Enter your email address to receive a 6-digit One-Time Password (OTP). The OTP
                    remains valid for <strong>5 minutes</strong>.
                  </p>

                  <div>
                    <label
                      htmlFor="forgot-name-input"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Your Name (আপনার নাম)
                    </label>
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <input
                        id="forgot-name-input"
                        type="text"
                        value={resetCustomerName}
                        onChange={(e) => setResetCustomerName(e.target.value)}
                        placeholder="e.g. Md. Rafiqul Islam"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="forgot-email-input"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Email Address (ইমেইল) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <input
                        id="forgot-email-input"
                        type="email"
                        required
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <button
                    id="forgot-send-otp-btn"
                    type="submit"
                    disabled={isSendingOtp}
                    className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {isSendingOtp ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending OTP Email...</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-4 h-4" />
                        <span>Send 6-Digit OTP (Valid 5 Min)</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyResetOtp} className="space-y-3">
                  {/* Live 5-Minute Validity Countdown */}
                  <div
                    className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between ${
                      remainingSeconds > 0
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {remainingSeconds > 0 ? 'OTP expires in:' : 'OTP expired (5-minute limit)'}
                    </span>
                    <span className="font-mono text-sm tabular-nums">
                      {formatCountdown(remainingSeconds)}
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="forgot-otp-input"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      6-Digit OTP Code (ইমেইলে পাঠানো কোড) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="forgot-otp-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={resetOtpCode}
                      onChange={(e) => setResetOtpCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                      placeholder="123456"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold tracking-[0.35em] text-center focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="forgot-new-password"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      New Password (নতুন পাসওয়ার্ড) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <input
                        id="forgot-new-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="forgot-confirm-password"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Confirm New Password <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <input
                        id="forgot-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <button
                    id="forgot-verify-otp-btn"
                    type="submit"
                    disabled={isVerifyingOtp || remainingSeconds === 0}
                    className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {isVerifyingOtp ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Verifying OTP...</span>
                      </>
                    ) : (
                      <span>Verify OTP &amp; Reset Password</span>
                    )}
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      disabled={isSendingOtp}
                      onClick={(e) => void handleRequestResetOtp(e)}
                      className="text-xs font-bold text-emerald-700 hover:underline disabled:opacity-50 cursor-pointer"
                    >
                      {isSendingOtp ? 'Resending...' : 'Resend a new 6-digit OTP'}
                    </button>
                  </div>
                </form>
              )
            ) : (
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
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      Password (পাসওয়ার্ড) <span className="text-rose-500">*</span>
                    </label>
                    {activeTab === 'login' && (
                      <button
                        id="open-forgot-password-btn"
                        type="button"
                        onClick={() => {
                          setActiveTab('forgot');
                          setOtpStep('request');
                          setErrorMsg('');
                          setSuccessMsg('');
                          if (phoneOrEmail.includes('@')) {
                            setResetEmail(phoneOrEmail.trim());
                          }
                        }}
                        className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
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
            )}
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

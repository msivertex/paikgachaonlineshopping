import React, { useEffect, useState } from 'react';
import type { User as FirebaseAuthUser } from 'firebase/auth';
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
  Eye,
  EyeOff,
  Home,
  FileText,
  KeyRound,
  Clock,
  ArrowLeft,
  Loader2,
  Pencil,
  Save,
  ShieldCheck,
  Heart,
  Crown,
  ShoppingBag,
  Users,
  Settings,
  Cloud,
  Shield,
  MessageSquare,
} from 'lucide-react';
import {
  getAdminRole,
  getAdminRoleLabel,
  isMasterAdmin,
  type AdminCommandTab,
} from '../firebase';
import { UserProfile, OrderDetails } from '../types';
import { PAIKGACHA_UNIONS } from '../data/products';
import { InvoiceModal } from './InvoiceModal';
import { CustomerOrdersPanel } from './CustomerOrdersPanel';
import { CustomerOrderDetailModal } from './CustomerOrderDetailModal';
import {
  extractEmailJsErrorDetails,
  isValidEmailAddress,
  sendForgotPasswordOtp,
  sha256Hex,
  verifyForgotPasswordOtp,
} from '../utils/emailjsService';
import {
  buildLocalAccountKey,
  CUSTOMER_DISTRICTS,
  filterOrdersForCustomer,
  findRegisteredProfileByEmail,
  readIsolatedProfile,
  saveCustomerProfile,
  signInCustomerWithGoogle,
} from '../utils/customerAccounts';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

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
  firebaseUser?: FirebaseAuthUser | null;
  onLogin: (profile: UserProfile) => void;
  onUpdateProfile: (profile: UserProfile) => void;
  onLogout: () => Promise<void> | void;
  orders: OrderDetails[];
  ordersSyncState?: 'connecting' | 'live' | 'local' | 'error';
  initialSection?: 'orders' | 'profile';
  wishlistCount?: number;
  onOpenWishlist?: () => void;
  onOpenAdmin?: (tab?: AdminCommandTab) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  firebaseUser,
  onLogin,
  onUpdateProfile,
  onLogout,
  orders,
  ordersSyncState = 'local',
  initialSection = 'orders',
  wishlistCount = 0,
  onOpenWishlist,
  onOpenAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'signup' | 'forgot'>('login');
  const [signedInSection, setSignedInSection] = useState<'orders' | 'profile'>(initialSection);

  // Login / Signup fields
  const [name, setName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [districtThana, setDistrictThana] = useState<string>(CUSTOMER_DISTRICTS[0]);
  const [unionArea, setUnionArea] = useState(PAIKGACHA_UNIONS[0]);
  const [address, setAddress] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [selectedDetailOrderId, setSelectedDetailOrderId] = useState<string | null>(null);
  const [selectedInvoiceOrderId, setSelectedInvoiceOrderId] = useState<string | null>(null);
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  // Per-account Profile & Address Editing state (when logged in)
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDistrict, setEditDistrict] = useState<string>(CUSTOMER_DISTRICTS[0]);
  const [editUnion, setEditUnion] = useState(PAIKGACHA_UNIONS[0]);
  const [editAddress, setEditAddress] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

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

  // Sync editable profile form strictly to the currently active account
  useEffect(() => {
    setAvatarLoadError(false);
    setProfileFeedback(null);
    setProfileError(null);
    if (user) {
      setEditName(user.name || '');
      setEditPhone(user.phone || '');
      setEditDistrict(user.districtThana || CUSTOMER_DISTRICTS[0]);
      setEditUnion(user.unionArea || PAIKGACHA_UNIONS[0]);
      setEditAddress(user.address || '');
      // Prompt new Google users to complete address if empty, without forcing it
      setIsEditingProfile(!user.phone && !user.address);
    } else {
      setEditName('');
      setEditPhone('');
      setEditDistrict(CUSTOMER_DISTRICTS[0]);
      setEditUnion(PAIKGACHA_UNIONS[0]);
      setEditAddress('');
      setIsEditingProfile(false);
    }
  }, [user?.accountKey, user?.uid, user?.email, user?.photoUrl]);

  useEffect(() => {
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

  useEffect(() => {
    if (isOpen) {
      setSignedInSection(initialSection);
    } else {
      setSelectedDetailOrderId(null);
      setSelectedInvoiceOrderId(null);
    }
  }, [isOpen, initialSection]);

  // Lock background page scroll while Profile / Auth modal is open
  useBodyScrollLock(isOpen);

  // Clear open order detail/invoice modals cleanly whenever active customer switches or logs out
  useEffect(() => {
    setSelectedDetailOrderId(null);
    setSelectedInvoiceOrderId(null);
  }, [user?.accountKey, user?.uid]);

  // Escape key closes ONLY this modal when no nested Order Detail or Invoice modal is open
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (selectedInvoiceOrderId || selectedDetailOrderId) return;
      if (!user && activeTab === 'forgot') {
        if (otpStep === 'verify') {
          setOtpStep('request');
        } else {
          setActiveTab('login');
        }
        return;
      }
      onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedInvoiceOrderId, selectedDetailOrderId, user, activeTab, otpStep, onClose]);

  if (!isOpen) return null;

  const handleHeaderBack = () => {
    if (!user) {
      if (activeTab === 'forgot') {
        setErrorMsg('');
        setSuccessMsg('');
        if (otpStep === 'verify') {
          setOtpStep('request');
        } else {
          setActiveTab('login');
        }
        return;
      }
      if (activeTab === 'signup') {
        setErrorMsg('');
        setSuccessMsg('');
        setActiveTab('login');
        return;
      }
      onClose();
      return;
    }

    if (signedInSection === 'profile' && isEditingProfile && (user.phone || user.address)) {
      setIsEditingProfile(false);
      setEditName(user.name || '');
      setEditPhone(user.phone || '');
      setEditDistrict(user.districtThana || CUSTOMER_DISTRICTS[0]);
      setEditUnion(user.unionArea || PAIKGACHA_UNIONS[0]);
      setEditAddress(user.address || '');
      return;
    }

    onClose();
  };

  // Strictly verified Google admin role (null for guests, mobile/email users, and normal Google customers)
  const adminRole = getAdminRole(firebaseUser);
  const adminRoleLabel = getAdminRoleLabel(adminRole);
  const isMaster = isMasterAdmin(firebaseUser);

  const accountOrders = filterOrdersForCustomer(orders, user);
  const selectedDetailOrder = selectedDetailOrderId
    ? accountOrders.find((o) => o.orderId === selectedDetailOrderId) || null
    : null;
  const selectedInvoiceOrder = selectedInvoiceOrderId
    ? accountOrders.find((o) => o.orderId === selectedInvoiceOrderId) || null
    : null;

  const formatCountdown = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setIsGoogleSigningIn(true);
    try {
      const googleProfile = await signInCustomerWithGoogle();
      onLogin(googleProfile);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code) : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg('Google sign-in popup was closed before completing.');
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg('Popup was blocked by your browser. Please allow popups and try again.');
      } else {
        setErrorMsg(
          err instanceof Error
            ? `Google sign-in failed: ${err.message}`
            : 'Could not sign in with Google. Please try again.'
        );
      }
    } finally {
      setIsGoogleSigningIn(false);
    }
  };

  const handleSaveProfileAndAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProfileFeedback(null);
    setProfileError(null);

    if (!editName.trim()) {
      setProfileError('Please enter your full name.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const { profile: saved, syncedToCloud } = await saveCustomerProfile(
        {
          ...user,
          name: editName.trim(),
          phone: editPhone.trim(),
          districtThana: editDistrict,
          unionArea: editUnion,
          address: editAddress.trim(),
        },
        firebaseUser
      );
      onUpdateProfile(saved);
      setIsEditingProfile(false);
      setProfileFeedback(
        syncedToCloud
          ? 'Profile & delivery address saved to your private account.'
          : 'Profile & delivery address saved for your account on this device.'
      );
    } catch (err) {
      setProfileError(
        err instanceof Error
          ? `Could not save profile: ${err.message}`
          : 'Failed to save your profile and delivery address.'
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleLogoutClick = async () => {
    setIsLoggingOut(true);
    try {
      await onLogout();
      setErrorMsg('');
      setSuccessMsg('');
      setProfileFeedback(null);
      setProfileError(null);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleRequestResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedEmail = resetEmail.trim();
    if (!trimmedEmail) {
      setErrorMsg('Please enter your email address to receive your OTP code.');
      return;
    }

    if (!trimmedEmail.includes('@') && /^[+\d\s()-]{7,}$/.test(trimmedEmail)) {
      setErrorMsg(
        'Password reset OTP is sent by email. Please enter your registered email address (not a mobile number).'
      );
      return;
    }

    if (!isValidEmailAddress(trimmedEmail)) {
      setErrorMsg(
        'Please enter a valid email address (e.g. name@example.com) to receive your OTP code.'
      );
      return;
    }

    const matchedLocalProfile = findRegisteredProfileByEmail(trimmedEmail);
    const resolvedCustomerName =
      resetCustomerName.trim() || matchedLocalProfile?.name?.trim() || undefined;

    setIsSendingOtp(true);
    try {
      const result = await sendForgotPasswordOtp({
        email: trimmedEmail,
        customerName: resolvedCustomerName,
      });
      setOtpExpiresAt(result.expiresAt);
      setOtpStep('verify');
      setResetOtpCode('');
      setSuccessMsg(
        `A 6-digit OTP has been sent to ${trimmedEmail}. It is valid for ${result.validMinutes} minutes.`
      );
    } catch (err) {
      const { status, text } = extractEmailJsErrorDetails(err);
      console.error('[ForgotPassword] OTP email request failed:', {
        status,
        text,
      });
      const detailedMessage =
        err instanceof Error && err.message.trim()
          ? err.message.trim()
          : `Could not send OTP email (EmailJS${status !== null ? ` HTTP ${status}` : ''}: ${text}).`;
      setErrorMsg(detailedMessage);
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

      const normalizedIdentifier = phoneOrEmail.trim().toLowerCase();
      const storedHashes = readStoredPasswordHashes();
      if (storedHashes[normalizedIdentifier]) {
        const enteredHash = await sha256Hex(`${normalizedIdentifier}:${password}`);
        if (enteredHash !== storedHashes[normalizedIdentifier]) {
          setErrorMsg('Incorrect password for this account. Use Forgot Password to reset.');
          return;
        }
      }

      const accountKey = buildLocalAccountKey(normalizedIdentifier);
      const existingSaved = readIsolatedProfile(accountKey);
      const isEmail = phoneOrEmail.includes('@');

      const profileToSave: UserProfile = existingSaved || {
        accountKey,
        authProvider: 'local',
        name: isEmail ? phoneOrEmail.split('@')[0] : `Customer (${phoneOrEmail.slice(-4)})`,
        phone: isEmail ? '' : phoneOrEmail.trim(),
        email: isEmail ? phoneOrEmail.trim() : '',
        districtThana: CUSTOMER_DISTRICTS[0],
        unionArea: PAIKGACHA_UNIONS[0],
        address: '',
      };

      const { profile: saved } = await saveCustomerProfile(profileToSave, null);
      onLogin(saved);
    } else if (activeTab === 'signup') {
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
      if (!password.trim() || password.trim().length < 6) {
        setErrorMsg('Please choose a password (at least 6 characters).');
        return;
      }

      const normalizedIdentifier = phoneOrEmail.trim().toLowerCase();
      const pwdHash = await sha256Hex(`${normalizedIdentifier}:${password}`);
      saveStoredPasswordHash(normalizedIdentifier, pwdHash);

      const isEmail = phoneOrEmail.includes('@');
      const accountKey = buildLocalAccountKey(normalizedIdentifier);
      const { profile: saved } = await saveCustomerProfile(
        {
          accountKey,
          authProvider: 'local',
          name: name.trim(),
          phone: isEmail ? '' : phoneOrEmail.trim(),
          email: isEmail ? phoneOrEmail.trim() : '',
          districtThana,
          unionArea,
          address: address.trim(),
        },
        null
      );
      onLogin(saved);
    }
  };

  return (
    <div
      id="customer-auth-backdrop"
      className="fixed inset-0 z-50 overflow-hidden bg-slate-900/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={user ? 'Customer Account' : 'Customer Login'}
      onClick={(e) => {
        if (e.target === e.currentTarget && !selectedDetailOrderId && !selectedInvoiceOrderId) {
          onClose();
        }
      }}
    >
      <div
        id="customer-auth-modal"
        className={`relative w-full ${
          user ? 'max-w-xl' : 'max-w-md'
        } max-h-[calc(100dvh-1rem)] sm:max-h-[90dvh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200 border border-slate-100`}
      >
        {/* Sticky Header with always-visible 44px Back & Close Buttons */}
        <div className="sticky top-0 z-20 px-3 py-2.5 sm:px-5 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-2 bg-gradient-to-r from-emerald-50 via-teal-50 to-slate-50 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              id="back-customer-auth-btn"
              type="button"
              onClick={handleHeaderBack}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shrink-0"
              aria-label="Go back"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            {user?.photoUrl && !avatarLoadError ? (
              <img
                id="customer-modal-google-photo"
                src={user.photoUrl}
                alt={user.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarLoadError(true)}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border-2 border-emerald-500 shadow-xs flex-shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-2xl bg-emerald-600 text-white hidden sm:flex items-center justify-center font-bold shadow-xs flex-shrink-0">
                {user ? user.name.charAt(0).toUpperCase() : <User className="w-5 h-5" />}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base truncate">
                {user
                  ? 'Customer Account'
                  : activeTab === 'forgot'
                  ? 'Reset Password (OTP)'
                  : activeTab === 'login'
                  ? 'Customer Login'
                  : 'Register New Account'}
              </h2>
              <p className="text-[11px] text-slate-500 font-medium truncate">
                {user ? `Signed in as ${user.name}` : 'Paikgacha Online Shopping'}
              </p>
            </div>
          </div>
          <button
            id="close-customer-auth-btn"
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-full bg-white hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Logged In View */}
        {user ? (
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-4">
            {/* Compact Account Strip + Sign Out */}
            <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 flex flex-wrap items-start sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                {user.photoUrl && !avatarLoadError ? (
                  <img
                    src={user.photoUrl}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarLoadError(true)}
                    className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm flex-shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-emerald-700 text-white font-extrabold text-base flex items-center justify-center border-2 border-white shadow-sm flex-shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <h3 className="font-extrabold text-emerald-950 text-sm sm:text-base break-words leading-snug">
                      {user.name}
                    </h3>
                    {adminRoleLabel && (
                      <span
                        id="profile-admin-role-badge"
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider shadow-2xs flex-shrink-0 ${
                          isMaster
                            ? 'bg-amber-400 text-slate-950 border border-amber-500/60'
                            : 'bg-emerald-700 text-white border border-emerald-800'
                        }`}
                      >
                        {isMaster ? (
                          <Crown className="w-3 h-3" />
                        ) : (
                          <ShieldCheck className="w-3 h-3" />
                        )}
                        <span>{adminRoleLabel}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                id="customer-logout-btn"
                type="button"
                disabled={isLoggingOut}
                onClick={() => void handleLogoutClick()}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 text-xs font-bold flex items-center gap-1 transition-colors shadow-2xs cursor-pointer flex-shrink-0 disabled:opacity-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isLoggingOut ? '...' : 'Logout'}</span>
              </button>
            </div>

            {/* Admin Controls Panel — lives strictly inside Profile for the 2 verified Google admin emails ONLY */}
            {adminRole && onOpenAdmin && (
              <div
                id="profile-admin-controls"
                className="p-3.5 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-3 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-start sm:items-center gap-2 min-w-0 flex-1">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        isMaster
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-emerald-500 text-slate-950'
                      }`}
                    >
                      {isMaster ? (
                        <Crown className="w-4 h-4" />
                      ) : (
                        <ShieldCheck className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold break-words">
                        {isMaster ? 'Master Admin Controls' : 'Super Admin Controls'}
                      </p>
                      <p className="text-[10px] text-amber-300 font-semibold break-words leading-snug">
                        {isMaster ? 'Full Control Access' : 'Daily Shop Access'}
                      </p>
                    </div>
                  </div>

                  <button
                    id="account-open-admin-center-btn"
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAdmin('orders');
                    }}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-colors flex-shrink-0 cursor-pointer ${
                      isMaster
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    }`}
                  >
                    Command Center
                  </button>
                </div>

                {/* Daily Shop Operations — both Master Admin & Super Admin */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    id="profile-admin-orders-btn"
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAdmin('orders');
                    }}
                    className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer space-y-1"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
                    <p className="text-[11px] font-bold text-white leading-tight">Orders &amp; Invoices</p>
                  </button>

                  <button
                    id="profile-admin-products-btn"
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAdmin('products');
                    }}
                    className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer space-y-1"
                  >
                    <Package className="w-3.5 h-3.5 text-amber-400" />
                    <p className="text-[11px] font-bold text-white leading-tight">Products &amp; Stock</p>
                  </button>

                  <button
                    id="profile-admin-customers-btn"
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAdmin('customers');
                    }}
                    className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer space-y-1"
                  >
                    <Users className="w-3.5 h-3.5 text-sky-400" />
                    <p className="text-[11px] font-bold text-white leading-tight">Customers</p>
                  </button>

                  <button
                    id="profile-admin-reviews-btn"
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAdmin('reviews');
                    }}
                    className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer space-y-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-rose-400" />
                    <p className="text-[11px] font-bold text-white leading-tight">Reviews</p>
                  </button>
                </div>

                {/* Master-Only Controls — strictly rendered ONLY for MASTER ADMIN (msivertex@gmail.com) */}
                {isMaster && (
                  <div className="pt-2 border-t border-slate-800 space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      Master Admin Exclusive
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <button
                        id="profile-master-settings-btn"
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAdmin('settings');
                        }}
                        className="p-2.5 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 text-left transition-colors cursor-pointer space-y-1"
                      >
                        <Settings className="w-3.5 h-3.5 text-amber-300" />
                        <p className="text-[11px] font-bold text-amber-100 leading-tight break-words">
                          Shop Settings
                        </p>
                      </button>

                      <button
                        id="profile-master-admins-btn"
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAdmin('admins');
                        }}
                        className="p-2.5 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 text-left transition-colors cursor-pointer space-y-1"
                      >
                        <Shield className="w-3.5 h-3.5 text-amber-300" />
                        <p className="text-[11px] font-bold text-amber-100 leading-tight break-words">
                          Admin Mgmt
                        </p>
                      </button>

                      <button
                        id="profile-master-diagnostics-btn"
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAdmin('diagnostics');
                        }}
                        className="p-2.5 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 text-left transition-colors cursor-pointer space-y-1 col-span-2 sm:col-span-1"
                      >
                        <Cloud className="w-3.5 h-3.5 text-amber-300" />
                        <p className="text-[11px] font-bold text-amber-100 leading-tight break-words">
                          Diagnostics
                        </p>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Signed-in Navigation Tabs: My Orders & Tracking vs Profile & Address (+ Wishlist shortcut) */}
            <div className={`grid ${onOpenWishlist ? 'grid-cols-3' : 'grid-cols-2'} p-1 bg-slate-100 rounded-2xl gap-1`}>
              <button
                id="account-tab-my-orders"
                type="button"
                onClick={() => setSignedInSection('orders')}
                className={`min-h-[40px] py-2 px-1.5 sm:px-2.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  signedInSection === 'orders'
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Package className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Orders</span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                  {accountOrders.length}
                </span>
              </button>

              <button
                id="account-tab-profile"
                type="button"
                onClick={() => setSignedInSection('profile')}
                className={`min-h-[40px] py-2 px-1.5 sm:px-2.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  signedInSection === 'profile'
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <User className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Profile</span>
              </button>

              {onOpenWishlist && (
                <button
                  id="account-open-wishlist-btn"
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWishlist();
                  }}
                  className="min-h-[40px] py-2 px-1.5 sm:px-2.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 text-rose-700 hover:bg-white hover:shadow-xs cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5 text-rose-600 fill-rose-600 shrink-0" />
                  <span>Wishlist</span>
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700">
                    {wishlistCount}
                  </span>
                </button>
              )}
            </div>

            {signedInSection === 'orders' ? (
              <CustomerOrdersPanel
                orders={accountOrders}
                user={user}
                syncState={ordersSyncState}
                onSelectOrder={(orderId) => setSelectedDetailOrderId(orderId)}
                onViewInvoice={(order) => setSelectedInvoiceOrderId(order.orderId)}
                onContinueShopping={onClose}
              />
            ) : (
              /* Profile & Saved Delivery Address Tab */
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-3">
                {profileFeedback && (
                  <div className="p-2.5 rounded-xl bg-white border border-emerald-200 text-emerald-800 text-[11px] font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span>{profileFeedback}</span>
                  </div>
                )}

                {profileError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold">
                    {profileError}
                  </div>
                )}

                {isEditingProfile ? (
                  <form
                    id="customer-profile-edit-form"
                    onSubmit={(e) => void handleSaveProfileAndAddress(e)}
                    className="space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-900">
                        Edit Saved Profile &amp; Delivery Address
                      </span>
                      {(user.phone || user.address) && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingProfile(false);
                            setEditName(user.name || '');
                            setEditPhone(user.phone || '');
                            setEditDistrict(user.districtThana || CUSTOMER_DISTRICTS[0]);
                            setEditUnion(user.unionArea || PAIKGACHA_UNIONS[0]);
                            setEditAddress(user.address || '');
                          }}
                          className="text-[11px] font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="profile-edit-name"
                        className="block text-[11px] font-bold text-slate-700 mb-1"
                      >
                        Full Name (আপনার নাম) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="profile-edit-name"
                        type="text"
                        required
                        maxLength={120}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-600"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="profile-edit-phone"
                        className="block text-[11px] font-bold text-slate-700 mb-1"
                      >
                        Mobile Number (মোবাইল নম্বর)
                      </label>
                      <input
                        id="profile-edit-phone"
                        type="tel"
                        maxLength={40}
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="e.g. 017XX-XXXXXX"
                        className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-600"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label
                          htmlFor="profile-edit-district"
                          className="block text-[11px] font-bold text-slate-700 mb-1"
                        >
                          District &amp; Thana (জেলা / থানা)
                        </label>
                        <select
                          id="profile-edit-district"
                          value={editDistrict}
                          onChange={(e) => setEditDistrict(e.target.value)}
                          className="w-full px-2.5 py-2 bg-white border border-emerald-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-emerald-600 cursor-pointer"
                        >
                          {CUSTOMER_DISTRICTS.map((dist) => (
                            <option key={dist} value={dist}>
                              {dist}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="profile-edit-union"
                          className="block text-[11px] font-bold text-slate-700 mb-1"
                        >
                          Union / Area (ইউনিয়ন / এলাকা)
                        </label>
                        <select
                          id="profile-edit-union"
                          value={editUnion}
                          onChange={(e) => setEditUnion(e.target.value)}
                          className="w-full px-2.5 py-2 bg-white border border-emerald-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-emerald-600 cursor-pointer"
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
                      <label
                        htmlFor="profile-edit-address"
                        className="block text-[11px] font-bold text-slate-700 mb-1"
                      >
                        Delivery Address (গ্রাম / রোড / বাড়ি / ল্যান্ডমার্ক)
                      </label>
                      <textarea
                        id="profile-edit-address"
                        rows={2}
                        maxLength={500}
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        placeholder="House, road, village or landmark for faster checkout..."
                        className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-600"
                      />
                    </div>

                    <button
                      id="customer-save-profile-btn"
                      type="submit"
                      disabled={isSavingProfile}
                      className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {isSavingProfile ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Saving to Your Account...</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-3.5 h-3.5" />
                          <span>Save Profile &amp; Address</span>
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="text-xs text-slate-700 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                        Private Saved Delivery Profile
                      </span>
                      <button
                        id="customer-edit-profile-btn"
                        type="button"
                        onClick={() => {
                          setProfileFeedback(null);
                          setProfileError(null);
                          setIsEditingProfile(true);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 hover:text-emerald-950 bg-white border border-emerald-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit Profile / Address</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                      <span>{user.phone || 'No mobile number saved yet'}</span>
                    </div>
                    {user.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                        <span className="truncate">{user.email}</span>
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 mt-0.5 flex-shrink-0" />
                      <span>
                        {user.address
                          ? `${user.address}, ${user.unionArea}${
                              user.districtThana ? `, ${user.districtThana}` : ''
                            }`
                          : 'No delivery address saved yet — click Edit to save for faster checkout.'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={onClose}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-bold transition-all shadow-md active:scale-98 cursor-pointer"
            >
              Continue Shopping in Paikgacha
            </button>
          </div>
        ) : (
          /* Login / Signup / Forgot Password OTP Forms */
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-4">
            {activeTab !== 'forgot' ? (
              <>
                {/* Customer Google Sign-In CTA */}
                <div className="space-y-2.5">
                  <button
                    id="customer-google-signin-btn"
                    type="button"
                    disabled={isGoogleSigningIn}
                    onClick={() => void handleGoogleSignIn()}
                    className="w-full py-2.5 px-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs border border-slate-300 shadow-2xs transition-all flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer"
                  >
                    {isGoogleSigningIn ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                        <span>Signing in with Google...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="#4285F4"
                            d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.28 14.29A7.19 7.19 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
                          />
                        </svg>
                        <span>Continue with Google (গুগল দিয়ে লগইন)</span>
                      </>
                    )}
                  </button>

                  <div className="relative flex items-center justify-center">
                    <div className="border-t border-slate-200 w-full" />
                    <span className="bg-white px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
                      or use email / mobile
                    </span>
                    <div className="border-t border-slate-200 w-full" />
                  </div>
                </div>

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
              </>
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
              <div
                id="auth-error-banner"
                role="alert"
                className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold break-words leading-relaxed"
              >
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-start gap-2 break-words">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span className="min-w-0 break-words">{successMsg}</span>
              </div>
            )}

            {activeTab === 'forgot' ? (
              otpStep === 'request' ? (
                <form onSubmit={handleRequestResetOtp} noValidate className="space-y-3">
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
                      onChange={(e) =>
                        setResetOtpCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))
                      }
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
                    Mobile Number or Email Address (মোবাইল নম্বর অথবা ইমেইল){' '}
                    <span className="text-rose-500">*</span>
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

                {/* Registration: Delivery Address in Paikgacha / Regional Khulna */}
                {activeTab === 'signup' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        District &amp; Thana (জেলা / থানা)
                      </label>
                      <select
                        value={districtThana}
                        onChange={(e) => setDistrictThana(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
                      >
                        {CUSTOMER_DISTRICTS.map((dist) => (
                          <option key={dist} value={dist}>
                            {dist}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Union / Area (ইউনিয়ন / এলাকা)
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
                        Delivery Address (গ্রাম / রোড / বাড়ি / ল্যান্ডমার্ক){' '}
                        <span className="text-rose-500">*</span>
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
                      {showPassword ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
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

            {/* Guest Checkout Availability Reassurance */}
            <div className="pt-2 border-t border-slate-100 text-center space-y-1">
              <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Your profile &amp; saved address stay strictly private to your account.</span>
              </p>
              <button
                id="continue-as-guest-btn"
                type="button"
                onClick={onClose}
                className="text-[11px] font-bold text-slate-600 hover:text-emerald-700 underline underline-offset-2 cursor-pointer"
              >
                Continue as Guest (No account required to checkout)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Live Order Detail & Tracking Modal */}
      {selectedDetailOrder && (
        <CustomerOrderDetailModal
          order={selectedDetailOrder}
          isLiveTracking={user?.authProvider === 'google' && ordersSyncState === 'live'}
          onClose={() => setSelectedDetailOrderId(null)}
          onViewInvoice={(order) => setSelectedInvoiceOrderId(order.orderId)}
        />
      )}

      {/* Official Invoice View / Print / PDF Modal */}
      {selectedInvoiceOrder && (
        <InvoiceModal
          isOpen={Boolean(selectedInvoiceOrder)}
          onClose={() => setSelectedInvoiceOrderId(null)}
          order={selectedInvoiceOrder}
          autoPrint={false}
        />
      )}
    </div>
  );
};

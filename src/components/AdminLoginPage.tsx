import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ShieldCheck,
  ShieldAlert,
  ArrowLeft,
  LogOut,
  Lock,
  Loader2,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import {
  ALLOWED_ADMIN_EMAILS,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../firebase';

interface AdminLoginPageProps {
  firebaseUser: User | null;
  wasRedirectedFromProtectedRoute: boolean;
  onExitAdmin: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  firebaseUser,
  wasRedirectedFromProtectedRoute,
  onExitAdmin,
}) => {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const isUnauthorizedSignedIn = Boolean(firebaseUser);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInAdminWithGoogle();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Google sign-in popup was closed before completing authentication.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.');
      } else {
        setAuthError('Unable to complete Google sign-in. Please try again.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    setIsSigningOut(true);
    try {
      await signOutAdmin();
    } catch {
      setAuthError('Failed to sign out. Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-3 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo variant="header" imgClassName="h-9 sm:h-10 w-auto object-contain shrink-0" />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-tight break-words">
                Paikgacha Online Shopping
              </p>
              <p className="text-[11px] font-semibold text-emerald-700">
                Admin Portal
              </p>
            </div>
          </div>

          <button
            id="admin-back-to-storefront-btn"
            type="button"
            onClick={onExitAdmin}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Storefront</span>
          </button>
        </div>
      </header>

      {/* Main Auth Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div
          id="admin-login-card"
          className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden"
        >
          <div className="bg-slate-950 text-white px-6 py-6 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Admin Sign In
            </h1>
            <p className="text-xs text-slate-300">
              Paikgacha Online Shopping • Restricted Management Access
            </p>
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            {wasRedirectedFromProtectedRoute && !isUnauthorizedSignedIn && (
              <div
                id="admin-protected-redirect-notice"
                className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900"
              >
                <Lock className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Protected Admin Route</p>
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    Sign in with an authorized administrator Google account to access the admin dashboard.
                  </p>
                </div>
              </div>
            )}

            {/* Unauthorized Google Account Denial Message */}
            {isUnauthorizedSignedIn && (
              <div
                id="admin-access-denied-banner"
                role="alert"
                className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h2 className="text-sm font-extrabold text-rose-900">
                      Access Denied — Unauthorized Account
                    </h2>
                    <p className="text-xs text-rose-800 leading-relaxed">
                      Signed in as{' '}
                      <strong className="font-mono break-all">
                        {firebaseUser?.email || 'Unknown Account'}
                      </strong>
                      . This account is not authorized to enter the Paikgacha Online Shopping admin panel.
                    </p>
                    <p className="text-[11px] text-rose-700">
                      Only approved administrator Gmail accounts may access this dashboard.
                    </p>
                  </div>
                </div>

                <button
                  id="admin-switch-account-btn"
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isSigningOut ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Signing Out...</span>
                    </>
                  ) : (
                    <>
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out &amp; Try Another Google Account</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold"
              >
                {authError}
              </div>
            )}

            {!isUnauthorizedSignedIn && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed text-center">
                  Use your authorized Google (Gmail) account to sign in and view live sales, order counts, low-stock alerts, and revenue metrics.
                </p>

                <button
                  id="admin-google-signin-btn"
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isSigningIn}
                  className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 hover:border-emerald-500 text-slate-900 font-bold text-sm flex items-center justify-center gap-3 shadow-xs transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
                >
                  {isSigningIn ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                      <span>Signing in with Google...</span>
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-5 h-5 flex-shrink-0"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          fill="#4285F4"
                          d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.44 1.14-4.06 1.14-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.29A7.22 7.22 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"
                        />
                      </svg>
                      <span>Sign in with Google</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
              <p className="font-semibold text-slate-700">Authorized Admin Policy</p>
              <p>
                Access is strictly verified via Firebase Authentication (Google provider) and Firestore Security Rules for{' '}
                <span className="font-mono text-slate-700">{ALLOWED_ADMIN_EMAILS.length}</span>{' '}
                designated administrator accounts.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

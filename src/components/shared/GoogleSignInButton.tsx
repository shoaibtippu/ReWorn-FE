'use client';

import { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { authService } from '@/services/authService';
import { saveAuth } from '@/lib/authCookies';

interface Props {
  onSuccess?: () => void;
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export default function GoogleSignInButton({ onSuccess }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const startGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      // loading is already true from button click
      setError(null);
      try {
        const res = await authService.googleSignIn(tokenResponse.access_token);
        saveAuth(res.accessToken);
        onSuccess?.();
        // Don't reset loading — we're navigating away; keeping it true prevents double-fire
      } catch {
        setError('Sign-in failed. Please try again.');
        setLoading(false);
      }
    },
    onError: () => {
      setError('Google sign-in failed. Please try again.');
      setLoading(false);
    },
    onNonOAuthError: () => {
      // User closed the popup or cancelled — reset so they can try again
      setLoading(false);
    },
  });

  function handleClick() {
    if (loading) return;
    setError(null);
    setLoading(true);
    startGoogleLogin();
  }

  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="
          group relative w-full h-[44px] flex items-center justify-center gap-3
          bg-white border border-[#DADCE0] rounded-xl cursor-pointer
          shadow-[0_1px_2px_0_rgba(60,64,67,0.08),0_1px_3px_1px_rgba(60,64,67,0.04)]
          transition-all duration-150
          hover:bg-[#F8FAFE] hover:border-[#D2E3FC]
          hover:shadow-[0_1px_3px_0_rgba(60,64,67,0.12),0_2px_6px_2px_rgba(60,64,67,0.06)]
          active:bg-[#ECF3FE]
          disabled:opacity-60 disabled:cursor-not-allowed
        "
      >
        {loading ? (
          <div className="w-[18px] h-[18px] border-2 border-[#DADCE0] border-t-[#4285F4] rounded-full animate-spin shrink-0" />
        ) : (
          <span className="shrink-0"><GoogleLogo /></span>
        )}
        <span className="text-sm font-medium tracking-[0.01em] text-[#3C4043]">
          {loading ? 'Signing in…' : 'Continue with Google'}
        </span>
      </button>

      {error && (
        <p className="text-xs text-red-500 text-center">{error}</p>
      )}
    </div>
  );
}

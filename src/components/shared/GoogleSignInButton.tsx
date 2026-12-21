'use client';

import { GoogleLogin, type CredentialResponse } from '@react-oauth/google';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/authService';
import { saveAuth } from '@/lib/authCookies';

interface Props {
  onSuccess?: () => void;
}

export default function GoogleSignInButton({ onSuccess }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function handleSuccess(credentialResponse: CredentialResponse) {
    if (!credentialResponse.credential) {
      setError('No credential received from Google.');
      return;
    }
    setError(null);
    try {
      const result = await authService.googleSignIn(credentialResponse.credential);
      saveAuth(result.accessToken);
      onSuccess ? onSuccess() : router.push('/products');
    } catch {
      setError('Sign-in failed. Please try again.');
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => setError('Google sign-in was cancelled or failed.')}
        theme="outline"
        shape="rectangular"
        width="100%"
        text="continue_with"
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

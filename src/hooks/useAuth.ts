'use client';

import { useSyncExternalStore } from 'react';
import { getToken, decodeUser, type AuthUser } from '@/lib/authCookies';

function getSnapshot() {
  const token = getToken();
  return token ? JSON.stringify(decodeUser(token)) : null;
}

function subscribe(cb: () => void) {
  window.addEventListener('storage', cb);
  return () => window.removeEventListener('storage', cb);
}

export function useAuth(): { user: AuthUser | null; isAuthenticated: boolean; isAdmin: boolean } {
  const snap = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const user: AuthUser | null = snap ? JSON.parse(snap) : null;
  return {
    user,
    isAuthenticated: !!user,
    isAdmin: user?.roles.includes('Admin') ?? false,
  };
}

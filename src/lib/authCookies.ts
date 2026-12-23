const COOKIE_NAME = 'access_token';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export function saveAuth(token: string) {
  if (typeof document === 'undefined') return;
  localStorage.setItem(COOKIE_NAME, token);
  document.cookie = `${COOKIE_NAME}=${token}; path=/; max-age=${MAX_AGE}; SameSite=Lax`;
}

export function clearAuth() {
  if (typeof document === 'undefined') return;
  localStorage.removeItem(COOKIE_NAME);
  document.cookie = `${COOKIE_NAME}=; path=/; max-age=0`;
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(COOKIE_NAME);
}

// ASP.NET Core role claim key
const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

export interface AuthUser {
  userId: string;
  email: string;
  roles: string[];
}

export function decodeUser(token: string): AuthUser | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    const raw = payload[ROLE_CLAIM];
    const roles: string[] = Array.isArray(raw) ? raw : raw ? [raw] : [];
    return { userId: payload.userId ?? payload.sub, email: payload.email, roles };
  } catch {
    return null;
  }
}

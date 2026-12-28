import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED = ['/account', '/messages'];
const ADMIN_ONLY = ['/admin'];
const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

function decodePayload(token: string): Record<string, unknown> | null {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

function isTokenValid(token: string): boolean {
  const payload = decodePayload(token);
  if (!payload) return false;
  const exp = payload.exp as number | undefined;
  if (!exp) return false;
  return exp * 1000 > Date.now();
}

function decodeRoles(token: string): string[] {
  const payload = decodePayload(token);
  if (!payload) return [];
  const raw = payload[ROLE_CLAIM] as string | string[] | undefined;
  return Array.isArray(raw) ? raw : raw ? [raw] : [];
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('access_token')?.value;

  const needsAuth = PROTECTED.some((p) => pathname.startsWith(p));
  const needsAdmin = ADMIN_ONLY.some((p) => pathname.startsWith(p));

  if (needsAuth || needsAdmin) {
    if (!token || !isTokenValid(token)) {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('redirect', pathname);
      const res = NextResponse.redirect(url);
      if (token && !isTokenValid(token)) {
        // Clear the stale cookie so the client also sees the logged-out state
        res.cookies.delete('access_token');
      }
      return res;
    }
  }

  if (needsAdmin && token) {
    const roles = decodeRoles(token);
    if (!roles.includes('Admin')) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/account/:path*', '/messages/:path*', '/admin/:path*'],
};

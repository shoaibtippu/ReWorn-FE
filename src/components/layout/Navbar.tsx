'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { clearAuth } from '@/lib/authCookies';

export default function Navbar() {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) router.push(`/products?search=${encodeURIComponent(search.trim())}`);
  }

  function logout() {
    clearAuth();
    router.push('/');
    router.refresh();
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = user?.email?.slice(0, 1).toUpperCase() ?? 'U';

  const accountLinks = [
    { href: '/account/profile', label: 'My Profile' },
    { href: '/account/listings', label: 'My Listings' },
    { href: '/account/offers', label: 'My Offers' },
    { href: '/account/wishlist', label: 'Wishlist' },
    { href: '/account/notifications', label: 'Notifications' },
    ...(isAdmin ? [{ href: '/admin', label: 'Admin Dashboard' }] : []),
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-charcoal/10">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-6">
        <Link href="/" className="font-display font-bold text-xl text-forest shrink-0">
          RE:WORN
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-xl">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for items…"
            className="w-full border border-charcoal/20 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
          />
        </form>

        <nav className="ml-auto flex items-center gap-4 text-sm">
          <Link href="/products" className="text-charcoal/70 hover:text-charcoal">Browse</Link>

          {isAuthenticated ? (
            <>
              <Link href="/messages" className="text-charcoal/70 hover:text-charcoal">Messages</Link>
              <Link
                href="/account/listings/new"
                className="bg-forest text-white px-4 py-1.5 rounded-lg hover:bg-forest/90 transition-colors font-medium"
              >
                Sell
              </Link>

              <div ref={menuRef} className="relative">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="w-8 h-8 rounded-full bg-forest/10 text-forest flex items-center justify-center font-semibold text-sm hover:bg-forest/20 transition-colors"
                >
                  {initials}
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-charcoal/8 py-1 z-50">
                    {accountLinks.map(({ href, label }) => (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2.5 text-sm text-charcoal hover:bg-charcoal/5 transition-colors"
                      >
                        {label}
                      </Link>
                    ))}
                    <div className="border-t border-charcoal/8 my-1" />
                    <button
                      onClick={logout}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                    >
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="text-charcoal/70 hover:text-charcoal font-medium">
                Sign in
              </Link>
              <Link
                href="/signup"
                className="bg-forest text-white px-4 py-1.5 rounded-lg hover:bg-forest/90 transition-colors font-medium"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

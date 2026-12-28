'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { Bell, User, ShoppingBag, Heart, MessageCircle, LayoutDashboard, LogOut, Tag, Search, PlusCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { clearAuth } from '@/lib/authCookies';
import { useNotificationBell } from '@/hooks/useNotificationBell';

export default function Navbar() {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { unreadCount } = useNotificationBell();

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
    { href: '/account/dashboard', label: 'Dashboard',     Icon: LayoutDashboard },
    { href: '/account/profile',   label: 'My Profile',    Icon: User },
    { href: '/account/listings',  label: 'My Listings',   Icon: ShoppingBag },
    { href: '/account/offers',    label: 'Offers',        Icon: Tag },
    { href: '/account/wishlist',  label: 'Wishlist',      Icon: Heart },
    ...(isAdmin ? [{ href: '/admin', label: 'Admin Panel', Icon: LayoutDashboard }] : []),
  ] as { href: string; label: string; Icon: React.ElementType }[];

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-charcoal/10">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-6">
        <Link href="/" className="font-display font-bold text-xl text-forest shrink-0">
          RE:WORN
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-xl relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/30 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for items…"
            className="w-full border border-charcoal/20 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
          />
        </form>

        <nav className="ml-auto flex items-center gap-3 text-sm">
          <Link href="/products" className="text-charcoal/70 hover:text-charcoal font-medium transition-colors">Browse</Link>

          {isAuthenticated ? (
            <>
              <Link href="/messages" className="relative p-2 text-charcoal/60 hover:text-charcoal transition-colors" title="Messages">
                <MessageCircle size={20} />
              </Link>

              <Link href="/account/notifications" className="relative p-2 text-charcoal/60 hover:text-charcoal transition-colors" title="Notifications">
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 bg-forest text-white text-[10px] font-bold rounded-full flex items-center justify-center px-0.5 leading-none">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>

              <Link
                href="/account/listings/new"
                className="flex items-center gap-1.5 bg-forest text-white px-4 py-2 rounded-xl hover:bg-forest/90 transition-all font-semibold text-sm shadow-sm hover:shadow-md"
              >
                <PlusCircle size={15} />
                Sell
              </Link>

              <div ref={menuRef} className="relative">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="w-9 h-9 rounded-full bg-forest text-white flex items-center justify-center font-bold text-sm hover:bg-forest/90 transition-colors shadow-sm ring-2 ring-white"
                >
                  {initials}
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-charcoal/8 overflow-hidden z-50">
                    {/* Profile header */}
                    <div className="flex items-center gap-3 px-4 py-3.5 bg-gradient-to-br from-forest/8 to-forest/4 border-b border-charcoal/6">
                      <div className="w-10 h-10 rounded-full bg-forest text-white flex items-center justify-center font-bold text-base shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-charcoal truncate">{user?.email?.split('@')[0]}</p>
                        <p className="text-xs text-charcoal/40 truncate">{user?.email}</p>
                      </div>
                    </div>

                    <div className="py-1.5">
                      {accountLinks.map(({ href, label, Icon }, i) => (
                        <>
                          {i === 1 && <div key="sep-profile" className="mx-3 my-1 border-t border-charcoal/6" />}
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-charcoal hover:bg-charcoal/5 transition-colors"
                          >
                            <Icon size={15} className={i === 0 ? 'text-forest' : 'text-charcoal/40'} />
                            <span className={i === 0 ? 'font-semibold text-forest' : ''}>{label}</span>
                          </Link>
                        </>
                      ))}
                    </div>

                    <div className="border-t border-charcoal/8">
                      <button
                        onClick={logout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={15} />
                        Log out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="text-charcoal/70 hover:text-charcoal font-medium transition-colors">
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

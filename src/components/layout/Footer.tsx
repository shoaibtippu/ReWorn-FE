'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-charcoal/8 bg-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div>
          <p className="font-display font-bold text-lg text-forest mb-3">RE:WORN</p>
          <p className="text-charcoal/50 text-xs leading-relaxed">
            Pakistan's premium peer-to-peer marketplace for pre-loved fashion.
          </p>
        </div>

        <div>
          <p className="font-semibold text-charcoal/60 uppercase tracking-wider text-[11px] mb-3">Marketplace</p>
          <ul className="space-y-2">
            <li><Link href="/products" className="text-charcoal/60 hover:text-charcoal transition-colors">Browse All</Link></li>
            <li><Link href="/account/listings/new" className="text-charcoal/60 hover:text-charcoal transition-colors">Sell an Item</Link></li>
            <li><Link href="/account/wishlist" className="text-charcoal/60 hover:text-charcoal transition-colors">Wishlist</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-semibold text-charcoal/60 uppercase tracking-wider text-[11px] mb-3">Account</p>
          <ul className="space-y-2">
            <li><Link href="/account/profile" className="text-charcoal/60 hover:text-charcoal transition-colors">Profile</Link></li>
            <li><Link href="/account/listings" className="text-charcoal/60 hover:text-charcoal transition-colors">My Listings</Link></li>
            <li><Link href="/account/offers" className="text-charcoal/60 hover:text-charcoal transition-colors">Offers</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-semibold text-charcoal/60 uppercase tracking-wider text-[11px] mb-3">Company</p>
          <ul className="space-y-2">
            <li><Link href="/terms" className="text-charcoal/60 hover:text-charcoal transition-colors">Terms of Service</Link></li>
            <li><Link href="/privacy" className="text-charcoal/60 hover:text-charcoal transition-colors">Privacy Policy</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-charcoal/5 py-5">
        <p className="text-center text-xs text-charcoal/40">
          © 2026 RE:WORN. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import {
  Package, Eye, Heart, TrendingUp, PlusCircle,
  ShoppingBag, Tag, ArrowRight, BarChart2, Star,
  CheckCircle2, FileEdit, PauseCircle, Archive,
} from 'lucide-react';
import { api } from '@/lib/apiClient';
import { authService } from '@/services/authService';
import type { ProductSummary } from '@/types';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmt(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function currency(n: number) {
  return `PKR ${n.toLocaleString()}`;
}

// ─── Stat card ───────────────────────────────────────────────────────────────

function StatCard({
  label, value, sub, icon: Icon, color, delay = 0,
}: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; color: string; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="bg-white rounded-2xl p-5 shadow-sm border border-charcoal/5 flex items-start gap-4"
    >
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-charcoal/40 uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-bold text-charcoal mt-0.5 leading-none">{value}</p>
        {sub && <p className="text-xs text-charcoal/40 mt-1">{sub}</p>}
      </div>
    </motion.div>
  );
}

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_CFG = {
  Active:  { label: 'Active',  Icon: CheckCircle2, cls: 'bg-green-50 text-green-700 border-green-200' },
  Draft:   { label: 'Draft',   Icon: FileEdit,     cls: 'bg-stone-100 text-charcoal/60 border-charcoal/15' },
  Paused:  { label: 'Paused',  Icon: PauseCircle,  cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  Sold:    { label: 'Sold',    Icon: Archive,      cls: 'bg-blue-50 text-blue-700 border-blue-200' },
} as const;

// ─── Listing row ─────────────────────────────────────────────────────────────

function ListingRow({ p }: { p: ProductSummary }) {
  const cfg = STATUS_CFG[p.status as keyof typeof STATUS_CFG];
  return (
    <Link href={`/account/listings/${p.id}/edit`}
      className="flex items-center gap-4 px-4 py-3.5 hover:bg-stone-50 transition-colors rounded-xl group"
    >
      <div className="w-12 h-12 rounded-xl overflow-hidden bg-stone-100 shrink-0">
        {p.coverImageUrl ? (
          <Image src={p.coverImageUrl} alt={p.title} width={48} height={48} className="object-cover w-full h-full" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag size={18} className="text-charcoal/20" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-charcoal truncate group-hover:text-forest transition-colors">{p.title}</p>
        <p className="text-xs text-charcoal/40 mt-0.5">{currency(p.price)}</p>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <span className="flex items-center gap-1 text-xs text-charcoal/40">
          <Eye size={12} /> {fmt(p.viewCount)}
        </span>
        <span className="flex items-center gap-1 text-xs text-charcoal/40">
          <Heart size={12} /> {fmt(p.wishlistCount)}
        </span>
        {cfg && (
          <span className={`flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${cfg.cls}`}>
            <cfg.Icon size={11} />
            {cfg.label}
          </span>
        )}
        <ArrowRight size={14} className="text-charcoal/20 group-hover:text-charcoal/40 transition-colors" />
      </div>
    </Link>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { data: profile } = useQuery({
    queryKey: ['my-profile'],
    queryFn: () => authService.getProfile(),
  });

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['my-products-all'],
    queryFn: () => api.get<ProductSummary[]>('/api/v1/products/my-products'),
  });

  // ── Derived stats ──
  const total      = products.length;
  const active     = products.filter((p) => p.status === 'Active').length;
  const sold       = products.filter((p) => p.status === 'Sold').length;
  const draft      = products.filter((p) => p.status === 'Draft').length;
  const paused     = products.filter((p) => p.status === 'Paused').length;
  const totalViews = products.reduce((s, p) => s + (p.viewCount ?? 0), 0);
  const totalLikes = products.reduce((s, p) => s + (p.wishlistCount ?? 0), 0);

  const topListings = [...products]
    .sort((a, b) => (b.viewCount + b.wishlistCount * 3) - (a.viewCount + a.wishlistCount * 3))
    .slice(0, 5);

  const recentListings = [...products]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        <div className="h-8 w-48 bg-stone-200 rounded-xl animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1,2,3,4].map((i) => <div key={i} className="h-24 bg-stone-100 rounded-2xl animate-pulse" />)}
        </div>
        <div className="h-64 bg-stone-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-charcoal/40 font-medium">{greeting},</p>
          <h1 className="font-display text-3xl font-semibold text-charcoal mt-0.5">
            {profile?.displayName ?? 'Seller'} 👋
          </h1>
          <p className="text-sm text-charcoal/40 mt-1">Here&apos;s how your shop is performing.</p>
        </div>
        <Link
          href="/account/listings/new"
          className="flex items-center gap-2 bg-forest text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-forest/90 transition-all shadow-sm hover:shadow-md shrink-0"
        >
          <PlusCircle size={16} />
          New Listing
        </Link>
      </div>

      {/* ── Stats grid ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Listings" value={total} sub={`${active} active`}
          icon={Package} color="bg-forest/10 text-forest" delay={0} />
        <StatCard label="Total Views"    value={fmt(totalViews)} sub="across all listings"
          icon={Eye} color="bg-blue-50 text-blue-600" delay={0.05} />
        <StatCard label="Wishlist Saves" value={fmt(totalLikes)} sub="people saved your items"
          icon={Heart} color="bg-rose-50 text-rose-500" delay={0.1} />
        <StatCard label="Items Sold"     value={sold} sub={draft > 0 ? `${draft} in draft` : 'keep listing!'}
          icon={TrendingUp} color="bg-amber-50 text-amber-600" delay={0.15} />
      </div>

      {/* ── Status breakdown ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="bg-white rounded-2xl p-5 shadow-sm border border-charcoal/5"
      >
        <div className="flex items-center gap-2 mb-4">
          <BarChart2 size={16} className="text-charcoal/40" />
          <h2 className="text-sm font-semibold text-charcoal">Listing breakdown</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          {([
            ['Active',  active,  'bg-green-500'],
            ['Paused',  paused,  'bg-amber-400'],
            ['Draft',   draft,   'bg-stone-300'],
            ['Sold',    sold,    'bg-blue-500'],
          ] as const).map(([label, count, barColor]) => (
            <div key={label} className="flex-1 min-w-[100px]">
              <div className="flex items-baseline justify-between mb-1.5">
                <span className="text-xs font-medium text-charcoal/60">{label}</span>
                <span className="text-sm font-bold text-charcoal">{count}</span>
              </div>
              <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${barColor} transition-all duration-700`}
                  style={{ width: total > 0 ? `${Math.round((count / total) * 100)}%` : '0%' }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Two column: top performers + recent ── */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* Top performers */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.25 }}
          className="bg-white rounded-2xl shadow-sm border border-charcoal/5 overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-charcoal/6">
            <div className="flex items-center gap-2">
              <Star size={15} className="text-amber-400 fill-amber-400" />
              <h2 className="text-sm font-semibold text-charcoal">Top Performers</h2>
            </div>
            <span className="text-xs text-charcoal/35">by views + saves</span>
          </div>
          {topListings.length === 0 ? (
            <EmptyState href="/account/listings/new" msg="No listings yet" />
          ) : (
            <div className="divide-y divide-charcoal/5">
              {topListings.map((p) => <ListingRow key={p.id} p={p} />)}
            </div>
          )}
        </motion.div>

        {/* Recent */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="bg-white rounded-2xl shadow-sm border border-charcoal/5 overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-charcoal/6">
            <div className="flex items-center gap-2">
              <Package size={15} className="text-charcoal/40" />
              <h2 className="text-sm font-semibold text-charcoal">Recent Listings</h2>
            </div>
            <Link href="/account/listings" className="text-xs text-forest font-semibold hover:underline">
              View all
            </Link>
          </div>
          {recentListings.length === 0 ? (
            <EmptyState href="/account/listings/new" msg="No listings yet" />
          ) : (
            <div className="divide-y divide-charcoal/5">
              {recentListings.map((p) => <ListingRow key={p.id} p={p} />)}
            </div>
          )}
        </motion.div>
      </div>

      {/* ── Quick links ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.35 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        {[
          { href: '/account/listings/new', label: 'New Listing',   Icon: PlusCircle,  color: 'bg-forest/8 text-forest border-forest/15' },
          { href: '/account/listings',     label: 'All Listings',  Icon: ShoppingBag, color: 'bg-charcoal/5 text-charcoal border-charcoal/10' },
          { href: '/account/offers',       label: 'Offers',        Icon: Tag,         color: 'bg-blue-50 text-blue-600 border-blue-100' },
          { href: '/account/profile',      label: 'Edit Profile',  Icon: Star,        color: 'bg-amber-50 text-amber-600 border-amber-100' },
        ].map(({ href, label, Icon, color }) => (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-2.5 p-4 rounded-2xl border-2 text-center transition-all hover:scale-[1.02] hover:shadow-sm ${color}`}
          >
            <Icon size={22} />
            <span className="text-xs font-semibold leading-tight">{label}</span>
          </Link>
        ))}
      </motion.div>

    </div>
  );
}

function EmptyState({ href, msg }: { href: string; msg: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10">
      <ShoppingBag size={28} className="text-charcoal/15" />
      <p className="text-sm text-charcoal/40">{msg}</p>
      <Link href={href} className="text-xs text-forest font-semibold hover:underline flex items-center gap-1">
        <PlusCircle size={12} /> List your first item
      </Link>
    </div>
  );
}

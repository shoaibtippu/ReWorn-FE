'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/apiClient';
import type { ProductSummary, PagedResult } from '@/types';

interface AdminStats {
  totalUsers: number;
  totalSellers: number;
  totalListings: number;
  activeListings: number;
  soldProducts: number;
  pendingReports: number;
}

interface AdminUser {
  id: string;
  email: string;
  displayName: string | null;
  isVerifiedSeller: boolean;
  isSuspended: boolean;
  createdAt: string;
}

type UserAction = 'suspend' | 'unsuspend' | 'verify-seller';
type Tab = 'stats' | 'users' | 'products';

const statCards = [
  { key: 'totalUsers',     label: 'Total Users'     },
  { key: 'totalSellers',   label: 'Sellers'         },
  { key: 'totalListings',  label: 'Total Listings'  },
  { key: 'activeListings', label: 'Active Listings' },
  { key: 'soldProducts',   label: 'Sold'            },
  { key: 'pendingReports', label: 'Pending Reports' },
] as const;

const PKR = (n: number) => `PKR ${n.toLocaleString('en-PK')}`;

export default function AdminDashboardPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>('stats');
  const [search, setSearch] = useState('');
  const [removeTarget, setRemoveTarget] = useState<ProductSummary | null>(null);
  const [removeReason, setRemoveReason] = useState('');

  // ── Stats ────────────────────────────────────────────────────────────
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.get<AdminStats>('/api/v1/admin/stats'),
  });

  // ── Users ────────────────────────────────────────────────────────────
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users', search],
    queryFn: () =>
      api.get<AdminUser[]>(`/api/v1/admin/users${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    enabled: tab === 'users',
  });

  const userActionMutation = useMutation({
    mutationFn: ({ userId, action }: { userId: string; action: UserAction }) =>
      api.post<void>(`/api/v1/admin/users/${userId}/action`, { action }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  // ── Products ─────────────────────────────────────────────────────────
  const { data: productsPage, isLoading: productsLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () =>
      api.get<PagedResult<ProductSummary>>('/api/v1/products?pageNumber=1&pageSize=50'),
    enabled: tab === 'products',
  });

  const removeProductMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      api.delete<void>(`/api/v1/admin/products/${id}?reason=${encodeURIComponent(reason)}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['admin-stats'] });
      setRemoveTarget(null);
      setRemoveReason('');
    },
  });

  const conditionLabel: Record<string, string> = {
    BrandNew: 'Brand New', LikeNew: 'Like New', Excellent: 'Excellent', Good: 'Good', Fair: 'Fair',
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-charcoal mb-8">Admin Dashboard</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-charcoal/10">
        {(['stats', 'users', 'products'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-3 px-1 text-sm font-medium capitalize border-b-2 transition-colors ${
              tab === t ? 'border-forest text-forest' : 'border-transparent text-charcoal/50 hover:text-charcoal'
            }`}
          >
            {t === 'stats' ? 'Overview' : t === 'users' ? 'Users' : 'Listings'}
          </button>
        ))}
      </div>

      {/* ── Overview ───────────────────────────────────────────────────── */}
      {tab === 'stats' && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {statsLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl p-5 border border-charcoal/8 animate-pulse h-20" />
              ))
            : statCards.map(({ key, label }) => (
                <div key={key} className="bg-white rounded-xl p-5 border border-charcoal/8">
                  <p className="text-xs text-charcoal/50 font-medium uppercase tracking-wide">{label}</p>
                  <p className="text-3xl font-semibold text-charcoal mt-1">{stats?.[key] ?? '—'}</p>
                </div>
              ))}
        </div>
      )}

      {/* ── Users ──────────────────────────────────────────────────────── */}
      {tab === 'users' && (
        <div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email or name…"
            className="w-full max-w-sm border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest mb-6"
          />

          {usersLoading ? (
            <div className="animate-pulse space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-14 bg-white rounded-xl border border-charcoal/8" />
              ))}
            </div>
          ) : !users?.length ? (
            <p className="text-sm text-charcoal/40 py-10 text-center">No users found.</p>
          ) : (
            <div className="space-y-2">
              {users.map((user) => (
                <div key={user.id} className="bg-white rounded-xl border border-charcoal/8 px-5 py-3 flex items-center gap-4">
                  <div className="w-9 h-9 rounded-full bg-forest/10 flex items-center justify-center text-forest font-semibold text-sm shrink-0">
                    {(user.displayName ?? user.email).charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-charcoal line-clamp-1">
                      {user.displayName ?? user.email}
                    </p>
                    <p className="text-xs text-charcoal/50">{user.email}</p>
                  </div>
                  <div className="flex gap-1 items-center">
                    {user.isVerifiedSeller && (
                      <span className="text-xs bg-forest/10 text-forest px-2 py-0.5 rounded-full">Verified</span>
                    )}
                    {user.isSuspended && (
                      <span className="text-xs bg-red-50 text-red-500 px-2 py-0.5 rounded-full">Suspended</span>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    {!user.isVerifiedSeller && (
                      <button
                        onClick={() => userActionMutation.mutate({ userId: user.id, action: 'verify-seller' })}
                        disabled={userActionMutation.isPending}
                        className="text-xs bg-forest/10 text-forest px-3 py-1.5 rounded-lg hover:bg-forest/20 transition-colors disabled:opacity-50"
                      >
                        Verify Seller
                      </button>
                    )}
                    {user.isSuspended ? (
                      <button
                        onClick={() => userActionMutation.mutate({ userId: user.id, action: 'unsuspend' })}
                        disabled={userActionMutation.isPending}
                        className="text-xs bg-charcoal/8 text-charcoal px-3 py-1.5 rounded-lg hover:bg-charcoal/15 transition-colors disabled:opacity-50"
                      >
                        Unsuspend
                      </button>
                    ) : (
                      <button
                        onClick={() => userActionMutation.mutate({ userId: user.id, action: 'suspend' })}
                        disabled={userActionMutation.isPending}
                        className="text-xs bg-red-50 text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                      >
                        Suspend
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Listings ───────────────────────────────────────────────────── */}
      {tab === 'products' && (
        <div>
          {productsLoading ? (
            <div className="animate-pulse space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-16 bg-white rounded-xl border border-charcoal/8" />
              ))}
            </div>
          ) : !productsPage?.data?.length ? (
            <p className="text-sm text-charcoal/40 py-10 text-center">No listings yet.</p>
          ) : (
            <div className="space-y-2">
              {productsPage.data.map((p) => (
                <div key={p.id} className="bg-white rounded-xl border border-charcoal/8 px-4 py-3 flex items-center gap-4">
                  {p.coverImageUrl ? (
                    <img src={p.coverImageUrl} alt={p.title} className="w-12 h-14 object-cover rounded-lg shrink-0" />
                  ) : (
                    <div className="w-12 h-14 bg-charcoal/5 rounded-lg shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-charcoal line-clamp-1">{p.title}</p>
                    <p className="text-xs text-charcoal/50">
                      {p.sellerDisplayName} · {p.categoryName} · {conditionLabel[p.condition] ?? p.condition}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-charcoal">{PKR(p.price)}</p>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                      p.status === 'Active' ? 'bg-forest/10 text-forest'
                      : p.status === 'Sold' ? 'bg-charcoal/8 text-charcoal/60'
                      : 'bg-amber-50 text-amber-600'
                    }`}>
                      {p.status}
                    </span>
                  </div>
                  <button
                    onClick={() => setRemoveTarget(p)}
                    className="text-xs bg-red-50 text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Remove product modal ────────────────────────────────────────── */}
      {removeTarget && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={(e) => e.target === e.currentTarget && setRemoveTarget(null)}
        >
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h2 className="font-display font-semibold text-charcoal mb-1">Remove Listing</h2>
            <p className="text-sm text-charcoal/60 mb-4 line-clamp-2">"{removeTarget.title}"</p>
            <label className="block text-xs font-medium text-charcoal/60 mb-1.5">Reason (shown to seller)</label>
            <textarea
              value={removeReason}
              onChange={(e) => setRemoveReason(e.target.value)}
              placeholder="Violates community guidelines…"
              rows={3}
              className="w-full border border-charcoal/20 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-300 mb-4"
            />
            <div className="flex gap-2">
              <button
                onClick={() => { setRemoveTarget(null); setRemoveReason(''); }}
                className="flex-1 border border-charcoal/20 text-charcoal text-sm font-medium py-2.5 rounded-xl hover:bg-charcoal/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => removeProductMutation.mutate({ id: removeTarget.id, reason: removeReason || 'Removed by admin.' })}
                disabled={removeProductMutation.isPending}
                className="flex-1 bg-red-500 text-white text-sm font-medium py-2.5 rounded-xl hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {removeProductMutation.isPending ? 'Removing…' : 'Confirm Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

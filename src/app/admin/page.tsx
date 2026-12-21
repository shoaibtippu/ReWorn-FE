'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/apiClient';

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

const statCards = [
  { key: 'totalUsers', label: 'Total Users' },
  { key: 'totalSellers', label: 'Sellers' },
  { key: 'totalListings', label: 'Total Listings' },
  { key: 'activeListings', label: 'Active Listings' },
  { key: 'soldProducts', label: 'Sold' },
  { key: 'pendingReports', label: 'Pending Reports' },
] as const;

export default function AdminDashboardPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'users' | 'stats'>('stats');

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.get<AdminStats>('/api/v1/admin/stats'),
  });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users', search],
    queryFn: () => api.get<AdminUser[]>(`/api/v1/admin/users${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    enabled: tab === 'users',
  });

  const actionMutation = useMutation({
    mutationFn: ({ userId, action }: { userId: string; action: UserAction }) =>
      api.post<void>(`/api/v1/admin/users/${userId}/action`, { action }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-charcoal mb-8">Admin Dashboard</h1>

      <div className="flex gap-2 mb-8 border-b border-charcoal/10">
        {(['stats', 'users'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-3 px-1 text-sm font-medium capitalize border-b-2 transition-colors ${
              tab === t ? 'border-forest text-forest' : 'border-transparent text-charcoal/50 hover:text-charcoal'
            }`}
          >
            {t === 'stats' ? 'Overview' : 'Users'}
          </button>
        ))}
      </div>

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
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-white rounded-xl border border-charcoal/8" />)}
            </div>
          ) : (
            <div className="space-y-2">
              {users?.map((user) => (
                <div key={user.id} className="bg-white rounded-xl border border-charcoal/8 px-5 py-3 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-charcoal line-clamp-1">{user.displayName ?? user.email}</p>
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
                        onClick={() => actionMutation.mutate({ userId: user.id, action: 'verify-seller' })}
                        className="text-xs bg-forest/10 text-forest px-3 py-1.5 rounded-lg hover:bg-forest/20 transition-colors"
                      >
                        Verify Seller
                      </button>
                    )}
                    {user.isSuspended ? (
                      <button
                        onClick={() => actionMutation.mutate({ userId: user.id, action: 'unsuspend' })}
                        className="text-xs bg-charcoal/8 text-charcoal px-3 py-1.5 rounded-lg hover:bg-charcoal/15 transition-colors"
                      >
                        Unsuspend
                      </button>
                    ) : (
                      <button
                        onClick={() => actionMutation.mutate({ userId: user.id, action: 'suspend' })}
                        className="text-xs bg-red-50 text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors"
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
    </div>
  );
}

'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import ProductCard from '@/components/shared/ProductCard';
import { api } from '@/lib/apiClient';
import type { UserProfile } from '@/types';
import type { ProductSummary } from '@/types';

export default function PublicProfilePage() {
  const { username } = useParams<{ username: string }>();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', username],
    queryFn: () => api.get<UserProfile>(`/api/v1/account/profile/by-username/${username}`),
    enabled: !!username,
  });

  const { data: productsPage } = useQuery({
    queryKey: ['seller-products', profile?.id],
    queryFn: () => api.get<{ data: ProductSummary[] }>(`/api/v1/products?sellerId=${profile?.id}&pageSize=50`),
    enabled: !!profile?.id,
  });
  const products = productsPage?.data;

  if (isLoading) return <div className="max-w-4xl mx-auto px-4 py-10 animate-pulse">Loading…</div>;
  if (!profile) return <div className="max-w-4xl mx-auto px-4 py-10 text-center">User not found.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl p-8 mb-8">
        <div className="flex items-start gap-6">
          {profile.imageUrl ? (
            <div className="relative w-20 h-20 rounded-full overflow-hidden shrink-0">
              <Image src={profile.imageUrl} alt={profile.displayName ?? ''} fill className="object-cover" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-full bg-forest/10 flex items-center justify-center text-forest text-3xl font-bold shrink-0">
              {profile.displayName?.charAt(0) ?? '?'}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-semibold text-charcoal">{profile.displayName}</h1>
              {profile.isVerifiedSeller && (
                <span className="text-xs bg-forest/10 text-forest px-2 py-0.5 rounded-full font-medium">✓ Verified</span>
              )}
            </div>
            <p className="text-sm text-charcoal/50 mt-0.5">@{username}</p>
            {profile.city && <p className="text-sm text-charcoal/50 mt-1">📍 {profile.city}</p>}
            {profile.bio && <p className="text-sm text-charcoal/70 mt-3 max-w-lg">{profile.bio}</p>}
          </div>
        </div>
      </div>

      {products && products.length > 0 && (
        <div>
          <h2 className="font-display text-xl font-semibold text-charcoal mb-4">Listings</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

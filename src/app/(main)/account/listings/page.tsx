'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import Image from 'next/image';
import { api } from '@/lib/apiClient';
import type { ProductSummary } from '@/types';

export default function MyListingsPage() {
  const qc = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: listings, isLoading } = useQuery({
    queryKey: ['my-listings'],
    queryFn: () => api.get<ProductSummary[]>('/api/v1/products/my'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete<void>(`/api/v1/products/${id}`),
    onSuccess: () => {
      setDeletingId(null);
      qc.invalidateQueries({ queryKey: ['my-listings'] });
    },
  });

  const publishMutation = useMutation({
    mutationFn: (id: string) => api.post<void>(`/api/v1/products/${id}/publish`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-listings'] }),
  });

  if (isLoading) return <div className="max-w-4xl mx-auto px-4 py-10 animate-pulse">Loading…</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl font-semibold text-charcoal">My Listings</h1>
        <Link
          href="/account/listings/new"
          className="bg-forest text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-forest/90 transition-colors"
        >
          + New Listing
        </Link>
      </div>

      {!listings || listings.length === 0 ? (
        <div className="text-center py-16 text-charcoal/50">
          <p className="mb-4">You have no listings yet.</p>
          <Link href="/account/listings/new" className="text-forest font-medium hover:underline">Create your first listing</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((p) => (
            <div key={p.id} className="bg-white rounded-xl border border-charcoal/8 p-4 flex gap-4 items-center">
              <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-charcoal/5">
                {p.coverImageUrl ? (
                  <Image src={p.coverImageUrl} alt={p.title} fill className="object-cover" />
                ) : (
                  <span className="text-xs text-charcoal/30 flex items-center justify-center h-full">No img</span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-charcoal line-clamp-1">{p.title}</p>
                <p className="text-sm text-charcoal/60">PKR {p.price.toLocaleString()}</p>
                <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${
                  p.status === 'Active' ? 'bg-forest/10 text-forest' :
                  p.status === 'Sold' ? 'bg-tan/20 text-tan' :
                  'bg-charcoal/8 text-charcoal/50'
                }`}>{p.status}</span>
              </div>

              <div className="flex gap-2 shrink-0">
                {p.status === 'Draft' && (
                  <button
                    onClick={() => publishMutation.mutate(p.id)}
                    disabled={publishMutation.isPending}
                    className="text-xs bg-forest/10 text-forest px-3 py-1.5 rounded-lg hover:bg-forest/20 transition-colors"
                  >
                    Publish
                  </button>
                )}
                <Link
                  href={`/account/listings/${p.id}/edit`}
                  className="text-xs bg-charcoal/8 text-charcoal px-3 py-1.5 rounded-lg hover:bg-charcoal/15 transition-colors"
                >
                  Edit
                </Link>
                {deletingId === p.id ? (
                  <div className="flex gap-1">
                    <button
                      onClick={() => deleteMutation.mutate(p.id)}
                      className="text-xs bg-red-500 text-white px-3 py-1.5 rounded-lg"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => setDeletingId(null)}
                      className="text-xs bg-charcoal/8 text-charcoal px-3 py-1.5 rounded-lg"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeletingId(p.id)}
                    className="text-xs text-red-400 hover:text-red-600 transition-colors"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

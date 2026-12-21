'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { offerService } from '@/services/offerService';

const STATUS_COLORS: Record<string, string> = {
  Pending: 'bg-tan/20 text-tan',
  Accepted: 'bg-forest/10 text-forest',
  Rejected: 'bg-red-50 text-red-500',
  Withdrawn: 'bg-charcoal/5 text-charcoal/40',
  CounterOffered: 'bg-blue-50 text-blue-600',
};

export default function MyOffersPage() {
  const qc = useQueryClient();

  const { data: offers, isLoading } = useQuery({
    queryKey: ['my-offers'],
    queryFn: offerService.getMyOffers,
  });

  const withdrawMutation = useMutation({
    mutationFn: (id: string) => offerService.withdraw(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-offers'] }),
  });

  if (isLoading) return <div className="max-w-2xl mx-auto px-4 py-10 animate-pulse">Loading…</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-charcoal mb-8">My Offers</h1>

      {!offers || offers.length === 0 ? (
        <div className="text-center py-16 text-charcoal/50">
          <p className="mb-4">You have not made any offers yet.</p>
          <Link href="/products" className="text-forest font-medium hover:underline">Browse listings</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {offers.map((offer) => (
            <div key={offer.id} className="bg-white rounded-xl border border-charcoal/8 p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <Link href={`/products/${offer.productId}`} className="text-sm font-medium text-charcoal hover:text-forest transition-colors line-clamp-1">
                  {offer.productTitle}
                </Link>
                <p className="text-sm text-charcoal/60 mt-0.5">
                  Offered: <span className="font-semibold text-charcoal">PKR {offer.amount.toLocaleString()}</span>
                </p>
                <p className="text-xs text-charcoal/40 mt-1">
                  {new Date(offer.createdAt).toLocaleDateString('en-PK', { dateStyle: 'medium' })}
                </p>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[offer.status] ?? 'bg-charcoal/5 text-charcoal/50'}`}>
                  {offer.status}
                </span>
                {offer.status === 'Pending' && (
                  <button
                    onClick={() => withdrawMutation.mutate(offer.id)}
                    disabled={withdrawMutation.isPending}
                    className="text-xs text-red-400 hover:text-red-600 transition-colors"
                  >
                    Withdraw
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

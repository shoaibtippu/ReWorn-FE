'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import Image from 'next/image';
import { wishlistService } from '@/services/wishlistService';
import type { ProductSummary } from '@/types';

export default function WishlistPage() {
  const qc = useQueryClient();

  const { data: items, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: wishlistService.getWishlist,
  });

  const removeMutation = useMutation({
    mutationFn: (productId: string) => wishlistService.removeFromWishlist(productId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['wishlist'] }),
  });

  if (isLoading) return <div className="max-w-4xl mx-auto px-4 py-10 animate-pulse">Loading…</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-charcoal mb-8">My Wishlist</h1>

      {!items || items.length === 0 ? (
        <div className="text-center py-16 text-charcoal/50">
          <p className="mb-4">Your wishlist is empty.</p>
          <Link href="/products" className="text-forest font-medium hover:underline">Browse listings</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((product: ProductSummary) => (
            <div key={product.id} className="bg-white rounded-xl overflow-hidden border border-charcoal/8 group">
              <Link href={`/products/${product.id}`} className="block relative h-48">
                {product.coverImageUrl ? (
                  <Image src={product.coverImageUrl} alt={product.title} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full bg-charcoal/5 flex items-center justify-center text-charcoal/30 text-xs">No image</div>
                )}
              </Link>
              <div className="p-3">
                <Link href={`/products/${product.id}`}>
                  <p className="text-sm font-medium text-charcoal line-clamp-1 hover:text-forest transition-colors">{product.title}</p>
                </Link>
                <p className="text-sm font-semibold text-forest mt-1">PKR {product.price.toLocaleString()}</p>
                <button
                  onClick={() => removeMutation.mutate(product.id)}
                  disabled={removeMutation.isPending}
                  className="mt-2 text-xs text-red-400 hover:text-red-600 transition-colors"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

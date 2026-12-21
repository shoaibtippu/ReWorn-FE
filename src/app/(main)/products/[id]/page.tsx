'use client';

import { useQuery, useMutation } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { useState } from 'react';
import { productService } from '@/services/productService';
import { api } from '@/lib/apiClient';
import { useAuth } from '@/hooks/useAuth';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [mainImage, setMainImage] = useState(0);
  const [offerAmount, setOfferAmount] = useState('');
  const [offerMessage, setOfferMessage] = useState('');

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productService.getProductById(id),
    enabled: !!id,
  });

  const makeOffer = useMutation({
    mutationFn: () =>
      api.post('/api/v1/offers', {
        productId: id,
        amount: Number(offerAmount),
        message: offerMessage || undefined,
      }),
    onSuccess: () => {
      setOfferAmount('');
      setOfferMessage('');
      alert('Offer sent!');
    },
  });

  const startConversation = useMutation({
    mutationFn: () => api.post<{ conversationId: string }>('/api/v1/conversations', { productId: id }),
    onSuccess: (data) => router.push(`/messages?conversation=${data.conversationId}`),
  });

  if (isLoading) return <div className="max-w-6xl mx-auto px-4 py-10 animate-pulse">Loading…</div>;
  if (isError || !product) return <div className="max-w-6xl mx-auto px-4 py-10 text-center">Product not found.</div>;

  const conditionLabel: Record<string, string> = {
    BrandNew: 'Brand New', LikeNew: 'Like New', Excellent: 'Excellent', Good: 'Good', Fair: 'Fair',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Images */}
        <div>
          <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-charcoal/5">
            {product.imageUrls[mainImage] ? (
              <Image
                src={product.imageUrls[mainImage]}
                alt={product.title}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-charcoal/20">No image</div>
            )}
          </div>

          {product.imageUrls.length > 1 && (
            <div className="flex gap-2 mt-3">
              {product.imageUrls.map((url, i) => (
                <button
                  key={i}
                  onClick={() => setMainImage(i)}
                  className={`relative w-16 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                    i === mainImage ? 'border-forest' : 'border-transparent'
                  }`}
                >
                  <Image src={url} alt="" fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="mb-1 text-sm text-charcoal/50">
            {product.categoryName} {product.brandName ? `· ${product.brandName}` : ''}
          </div>
          <h1 className="font-display text-3xl font-semibold text-charcoal">{product.title}</h1>

          <div className="flex items-baseline gap-3 mt-4">
            <span className="text-3xl font-bold text-charcoal">PKR {product.price.toLocaleString()}</span>
            {product.originalPrice && (
              <span className="text-lg text-charcoal/40 line-through">
                PKR {product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            <span className="text-xs bg-charcoal/5 text-charcoal/60 px-3 py-1 rounded-full">
              {conditionLabel[product.condition] ?? product.condition}
            </span>
            {product.size && <span className="text-xs bg-charcoal/5 text-charcoal/60 px-3 py-1 rounded-full">Size: {product.size}</span>}
            {product.color && <span className="text-xs bg-charcoal/5 text-charcoal/60 px-3 py-1 rounded-full">{product.color}</span>}
            {product.city && <span className="text-xs bg-charcoal/5 text-charcoal/60 px-3 py-1 rounded-full">📍 {product.city}</span>}
          </div>

          {product.description && (
            <p className="mt-6 text-sm text-charcoal/70 leading-relaxed">{product.description}</p>
          )}

          {/* Seller */}
          <div className="mt-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-forest/10 flex items-center justify-center text-forest font-medium">
              {product.sellerDisplayName.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-medium text-charcoal">{product.sellerDisplayName}</p>
              {product.sellerIsVerified && (
                <p className="text-xs text-forest">✓ Verified Seller</p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 space-y-3">
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => startConversation.mutate()}
                  disabled={startConversation.isPending}
                  className="w-full border border-forest text-forest rounded-xl py-3 font-medium hover:bg-forest hover:text-white transition-colors disabled:opacity-50"
                >
                  {startConversation.isPending ? 'Opening chat…' : 'Message seller'}
                </button>

                {product.isNegotiable && (
                  <div className="border border-charcoal/20 rounded-xl p-4">
                    <p className="text-sm font-medium text-charcoal mb-3">Make an offer</p>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="number"
                        placeholder="PKR amount"
                        value={offerAmount}
                        onChange={(e) => setOfferAmount(e.target.value)}
                        className="flex-1 border border-charcoal/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Optional message"
                      value={offerMessage}
                      onChange={(e) => setOfferMessage(e.target.value)}
                      className="w-full border border-charcoal/20 rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-forest"
                    />
                    <button
                      onClick={() => makeOffer.mutate()}
                      disabled={!offerAmount || makeOffer.isPending}
                      className="w-full bg-tan text-charcoal rounded-lg py-2 text-sm font-medium hover:bg-tan/80 disabled:opacity-40 transition-colors"
                    >
                      {makeOffer.isPending ? 'Sending…' : 'Send offer'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="border border-charcoal/15 rounded-xl p-5 text-center bg-charcoal/2">
                <p className="text-sm text-charcoal/60 mb-3">Sign in to message the seller or make an offer</p>
                <a
                  href={`/login?redirect=/products/${id}`}
                  className="inline-block bg-forest text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-forest/90 transition-colors"
                >
                  Sign in to buy
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

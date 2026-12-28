'use client';

import { useQuery, useMutation } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { productService } from '@/services/productService';
import { api } from '@/lib/apiClient';
import { useAuth } from '@/hooks/useAuth';
import { useWishlistIds, useToggleWishlist } from '@/hooks/useWishlistIds';

function SellerAvatar({ name, imageUrl }: { name: string; imageUrl: string | null }) {
  return (
    <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0 bg-forest/10 flex items-center justify-center text-forest font-medium text-sm">
      {imageUrl ? (
        <Image src={imageUrl} alt={name} fill className="object-cover" sizes="40px" />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </div>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { data: wishlistIds } = useWishlistIds();
  const { add: wishlistAdd, remove: wishlistRemove } = useToggleWishlist();
  const [mainImage, setMainImage] = useState(0);
  const [offerAmount, setOfferAmount] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [offerSent, setOfferSent] = useState(false);

  // Reset offer fields and image index whenever the product changes or on mount
  useEffect(() => {
    setOfferAmount('');
    setOfferMessage('');
    setOfferSent(false);
    setMainImage(0);
  }, [id]);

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
      setOfferSent(true);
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
          <div className="flex items-start gap-3">
            <h1 className="font-display text-3xl font-semibold text-charcoal flex-1">{product.title}</h1>
            {/* Wishlist heart */}
            <motion.button
              onClick={() => {
                if (!isAuthenticated) { router.push(`/login?redirect=/products/${id}`); return; }
                const isWishlisted = wishlistIds?.has(id) ?? false;
                if (isWishlisted) wishlistRemove.mutate(id);
                else wishlistAdd.mutate(id);
              }}
              whileTap={{ scale: 0.85 }}
              className="mt-1 w-10 h-10 rounded-full border border-charcoal/15 flex items-center justify-center hover:bg-charcoal/5 transition-colors shrink-0"
            >
              <Heart
                size={18}
                className={(wishlistIds?.has(id) ?? false) ? 'text-red-500 fill-red-500' : 'text-charcoal/50'}
              />
            </motion.button>
          </div>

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
          <div className="mt-6">
            {product.sellerUsername ? (
              <Link href={`/profile/${product.sellerUsername}`} className="flex items-center gap-3 group w-fit">
                <SellerAvatar name={product.sellerDisplayName} imageUrl={product.sellerImageUrl} />
                <div>
                  <p className="text-sm font-medium text-charcoal group-hover:text-forest transition-colors">{product.sellerDisplayName}</p>
                  {product.sellerIsVerified && <p className="text-xs text-forest">✓ Verified Seller</p>}
                </div>
              </Link>
            ) : (
              <div className="flex items-center gap-3">
                <SellerAvatar name={product.sellerDisplayName} imageUrl={product.sellerImageUrl} />
                <div>
                  <p className="text-sm font-medium text-charcoal">{product.sellerDisplayName}</p>
                  {product.sellerIsVerified && <p className="text-xs text-forest">✓ Verified Seller</p>}
                </div>
              </div>
            )}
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

                    {offerSent ? (
                      <div className="flex items-center gap-2 bg-forest/8 border border-forest/20 text-forest rounded-lg px-4 py-3 text-sm font-medium">
                        <span className="text-base">✓</span>
                        Offer sent! The seller will get back to you.
                      </div>
                    ) : (
                      <>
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
                        {makeOffer.isError && (
                          <p className="text-xs text-red-500 mt-2">Something went wrong. Please try again.</p>
                        )}
                      </>
                    )}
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

          {/* Report listing */}
          {isAuthenticated && <ReportPanel productId={id} />}
        </div>
      </div>
    </div>
  );
}

function ReportPanel({ productId }: { productId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState(false);

  const report = useMutation({
    mutationFn: () =>
      api.post('/api/v1/reports', { productId, reason, details: details || undefined }),
    onSuccess: () => { setSent(true); setReason(''); setDetails(''); },
  });

  if (!open)
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-6 text-xs text-charcoal/40 hover:text-red-400 transition-colors"
      >
        Report this listing
      </button>
    );

  return (
    <div className="mt-6 border border-charcoal/10 rounded-xl p-4 bg-stone-50">
      <p className="text-sm font-medium text-charcoal mb-3">Report this listing</p>
      {sent ? (
        <p className="text-sm text-forest">Thank you — your report has been submitted.</p>
      ) : (
        <>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border border-charcoal/20 rounded-lg px-3 py-2 text-sm mb-2 bg-white focus:outline-none focus:ring-2 focus:ring-forest"
          >
            <option value="">Select a reason…</option>
            <option value="Counterfeit">Counterfeit / Fake item</option>
            <option value="Misleading">Misleading description</option>
            <option value="Prohibited">Prohibited item</option>
            <option value="Spam">Spam / duplicate listing</option>
            <option value="Other">Other</option>
          </select>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Additional details (optional)"
            rows={2}
            className="w-full border border-charcoal/20 rounded-lg px-3 py-2 text-sm mb-3 resize-none bg-white focus:outline-none focus:ring-2 focus:ring-forest"
          />
          <div className="flex gap-2">
            <button
              onClick={() => report.mutate()}
              disabled={!reason || report.isPending}
              className="text-xs bg-red-50 text-red-500 font-medium px-4 py-2 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-40"
            >
              {report.isPending ? 'Submitting…' : 'Submit report'}
            </button>
            <button
              onClick={() => setOpen(false)}
              className="text-xs text-charcoal/50 hover:text-charcoal px-4 py-2 rounded-lg border border-charcoal/15 transition-colors"
            >
              Cancel
            </button>
          </div>
        </>
      )}
    </div>
  );
}

'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useWishlistIds, useToggleWishlist } from '@/hooks/useWishlistIds';
import type { ProductSummary } from '@/types';

interface Props {
  product: ProductSummary;
  index?: number;
}

const conditionLabel: Record<string, string> = {
  BrandNew: 'Brand New', LikeNew: 'Like New', Excellent: 'Excellent', Good: 'Good', Fair: 'Fair',
};
const conditionColor: Record<string, string> = {
  BrandNew: 'bg-emerald-50 text-emerald-600',
  LikeNew:  'bg-sky-50 text-sky-600',
  Excellent:'bg-violet-50 text-violet-600',
  Good:     'bg-amber-50 text-amber-600',
  Fair:     'bg-rose-50 text-rose-600',
};

export default function ProductCard({ product, index = 0 }: Props) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { data: wishlistIds } = useWishlistIds();
  const { add, remove } = useToggleWishlist();

  const images = product.imageUrls?.length
    ? product.imageUrls
    : product.coverImageUrl ? [product.coverImageUrl] : [];

  const [imgIdx, setImgIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  const isWishlisted = wishlistIds?.has(product.id) ?? false;
  const isTogglingWishlist = add.isPending || remove.isPending;

  const prev = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setImgIdx((i) => (i - 1 + images.length) % images.length);
  }, [images.length]);

  const next = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setImgIdx((i) => (i + 1) % images.length);
  }, [images.length]);

  function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push(`/login?redirect=/products/${product.id}`);
      return;
    }
    if (isWishlisted) remove.mutate(product.id);
    else add.mutate(product.id);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay: index * 0.055, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
    >
      <Link
        href={`/products/${product.id}`}
        className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* ── Image carousel ─────────────────────────────── */}
        <div className="relative aspect-square bg-stone-50 overflow-hidden">
          {images.length > 0 ? (
            <>
              <AnimatePresence mode="wait">
                <motion.div
                  key={imgIdx}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={images[imgIdx]}
                    alt={product.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    priority={index < 4}
                  />
                </motion.div>
              </AnimatePresence>

              {/* Arrows */}
              {images.length > 1 && hovered && (
                <>
                  <button
                    onClick={prev}
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center hover:bg-white transition-colors"
                  >
                    <ChevronLeft size={14} className="text-charcoal" />
                  </button>
                  <button
                    onClick={next}
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center hover:bg-white transition-colors"
                  >
                    <ChevronRight size={14} className="text-charcoal" />
                  </button>
                </>
              )}

              {/* Dot indicators */}
              {images.length > 1 && (
                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1 z-10">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      onClick={(e) => { e.preventDefault(); setImgIdx(i); }}
                      className={`rounded-full transition-all duration-300 ${
                        i === imgIdx ? 'w-4 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/50 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-charcoal/20">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <path d="M21 15l-5-5L5 21"/>
              </svg>
              <span className="text-xs">No photo</span>
            </div>
          )}

          {/* Badges */}
          {product.isNegotiable && (
            <span className="absolute top-2.5 left-2.5 z-10 bg-tan text-charcoal text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
              Negotiable
            </span>
          )}

          {/* Wishlist heart */}
          <motion.button
            onClick={handleWishlist}
            disabled={isTogglingWishlist}
            className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/85 backdrop-blur-sm shadow-sm flex items-center justify-center transition-all"
            animate={{ opacity: hovered || isWishlisted ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            whileTap={{ scale: 0.85 }}
          >
            <motion.div
              animate={{ scale: isTogglingWishlist ? 0.8 : 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            >
              <Heart
                size={14}
                className={isWishlisted ? 'text-red-500 fill-red-500' : 'text-charcoal/60'}
              />
            </motion.div>
          </motion.button>
        </div>

        {/* ── Info ───────────────────────────────────────── */}
        <div className="p-3.5">
          {(product.brandName || product.categoryName) && (
            <p className="text-[10px] font-semibold text-charcoal/40 uppercase tracking-widest truncate mb-0.5">
              {product.brandName ?? product.categoryName}
            </p>
          )}

          <h2 className="text-sm font-medium text-charcoal leading-snug line-clamp-2 min-h-[2.5rem]">
            {product.title}
          </h2>

          <div className="flex items-center justify-between mt-2.5 gap-1.5">
            <span className="text-[15px] font-bold text-charcoal tracking-tight">
              PKR {product.price.toLocaleString('en-PK')}
            </span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${conditionColor[product.condition] ?? 'bg-charcoal/5 text-charcoal/50'}`}>
              {conditionLabel[product.condition] ?? product.condition}
            </span>
          </div>

          <p className="text-[11px] text-charcoal/40 mt-1.5 truncate">
            {product.sellerDisplayName}{product.city ? ` · ${product.city}` : ''}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

import Link from 'next/link';
import Image from 'next/image';
import type { ProductSummary } from '@/types';

interface Props {
  product: ProductSummary;
}

const conditionLabel: Record<string, string> = {
  BrandNew: 'Brand New',
  LikeNew: 'Like New',
  Excellent: 'Excellent',
  Good: 'Good',
  Fair: 'Fair',
};

export default function ProductCard({ product }: Props) {
  return (
    <Link href={`/products/${product.id}`} className="group block bg-white rounded-xl overflow-hidden hover:shadow-md transition-shadow">
      <div className="relative aspect-[3/4] bg-charcoal/5">
        {product.coverImageUrl ? (
          <Image
            src={product.coverImageUrl}
            alt={product.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-charcoal/20 text-xs">
            No image
          </div>
        )}
        {product.isNegotiable && (
          <span className="absolute top-2 left-2 bg-tan text-charcoal text-[10px] font-medium px-2 py-0.5 rounded-full">
            Negotiable
          </span>
        )}
      </div>

      <div className="p-3">
        <p className="text-xs text-charcoal/50 truncate">{product.sellerDisplayName} · {product.city ?? '—'}</p>
        <h2 className="font-medium text-charcoal text-sm truncate mt-0.5">{product.title}</h2>
        <div className="flex items-center justify-between mt-1.5">
          <span className="font-semibold text-charcoal">PKR {product.price.toLocaleString()}</span>
          <span className="text-[10px] text-charcoal/40 bg-charcoal/5 px-2 py-0.5 rounded-full">
            {conditionLabel[product.condition] ?? product.condition}
          </span>
        </div>
      </div>
    </Link>
  );
}

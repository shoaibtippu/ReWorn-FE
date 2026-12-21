'use client';

import { useQuery } from '@tanstack/react-query';
import type { ProductFilter } from '@/services/productService';
import { brandService } from '@/services/brandService';

interface Props {
  value: ProductFilter;
  onChange: (f: ProductFilter) => void;
}

const conditions = ['BrandNew', 'LikeNew', 'Excellent', 'Good', 'Fair'];
const conditionLabel: Record<string, string> = {
  BrandNew: 'Brand New', LikeNew: 'Like New', Excellent: 'Excellent', Good: 'Good', Fair: 'Fair',
};

export default function ProductFilters({ value, onChange }: Props) {
  const update = (patch: Partial<ProductFilter>) =>
    onChange({ ...value, ...patch, pageNumber: 1 });

  const { data: brands } = useQuery({
    queryKey: ['brands'],
    queryFn: brandService.getBrands,
    staleTime: Infinity,
  });

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-medium text-sm text-charcoal mb-3">Condition</h3>
        <div className="space-y-2">
          {conditions.map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={value.condition === c}
                onChange={(e) => update({ condition: e.target.checked ? c : undefined })}
                className="accent-forest"
              />
              {conditionLabel[c]}
            </label>
          ))}
        </div>
      </div>

      {brands && brands.length > 0 && (
        <div>
          <h3 className="font-medium text-sm text-charcoal mb-3">Brand</h3>
          <select
            value={value.brandId ?? ''}
            onChange={(e) => update({ brandId: e.target.value || undefined })}
            className="w-full border border-charcoal/20 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest bg-white"
          >
            <option value="">All brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
      )}

      <div>
        <h3 className="font-medium text-sm text-charcoal mb-3">Price Range (PKR)</h3>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={value.minPrice ?? ''}
            onChange={(e) => update({ minPrice: e.target.value ? Number(e.target.value) : undefined })}
            className="w-full border border-charcoal/20 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
          />
          <input
            type="number"
            placeholder="Max"
            value={value.maxPrice ?? ''}
            onChange={(e) => update({ maxPrice: e.target.value ? Number(e.target.value) : undefined })}
            className="w-full border border-charcoal/20 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
          />
        </div>
      </div>

      <div>
        <h3 className="font-medium text-sm text-charcoal mb-3">City</h3>
        <input
          type="text"
          placeholder="Karachi, Lahore…"
          value={value.city ?? ''}
          onChange={(e) => update({ city: e.target.value || undefined })}
          className="w-full border border-charcoal/20 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
        />
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={value.isNegotiable === true}
            onChange={(e) => update({ isNegotiable: e.target.checked ? true : undefined })}
            className="accent-forest"
          />
          <span className="font-medium">Negotiable only</span>
        </label>
      </div>

      <button
        onClick={() => onChange({ pageNumber: 1, pageSize: value.pageSize })}
        className="w-full text-sm text-charcoal/50 hover:text-charcoal underline"
      >
        Clear filters
      </button>
    </div>
  );
}

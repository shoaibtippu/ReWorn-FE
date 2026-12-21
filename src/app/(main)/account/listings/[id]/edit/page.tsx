'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/apiClient';
import type { ProductDetail, Category } from '@/types';
import ImageUploader from '@/components/shared/ImageUploader';
import { brandService } from '@/services/brandService';

const schema = z.object({
  title: z.string().min(5, 'Too short'),
  description: z.string().min(20, 'Too short').nullable(),
  price: z.preprocess((v) => parseFloat(String(v)), z.number().positive()),
  isNegotiable: z.boolean(),
  condition: z.enum(['BrandNew', 'LikeNew', 'Excellent', 'Good', 'Fair']),
  categoryId: z.string().min(1),
  brandId: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  size: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
  measurements: z.string().optional().nullable(),
  defects: z.string().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

export default function EditListingPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => api.get<ProductDetail>(`/api/v1/products/${id}`),
    enabled: !!id,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get<Category[]>('/api/v1/categories'),
  });

  const { data: brands } = useQuery({
    queryKey: ['brands'],
    queryFn: brandService.getBrands,
    staleTime: Infinity,
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    values: product ? {
      title: product.title,
      description: product.description,
      price: product.price,
      isNegotiable: product.isNegotiable,
      condition: product.condition as 'BrandNew' | 'LikeNew' | 'Excellent' | 'Good' | 'Fair',
      categoryId: product.categoryId,
      brandId: product.brandId,
      city: product.city,
      size: product.size,
      color: product.color,
      measurements: product.measurements,
      defects: product.defects,
    } : undefined,
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) => api.put<void>(`/api/v1/products/${id}`, data),
    onSuccess: () => router.push('/account/listings'),
  });

  if (isLoading) return <div className="max-w-2xl mx-auto px-4 py-10 animate-pulse">Loading…</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-charcoal mb-8">Edit Listing</h1>

      <div className="mb-8">
        <ImageUploader productId={id} />
      </div>

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-5">
        {([
          { name: 'title' as const, label: 'Title' },
          { name: 'price' as const, label: 'Price (PKR)', type: 'number' },
          { name: 'city' as const, label: 'City' },
          { name: 'size' as const, label: 'Size' },
          { name: 'color' as const, label: 'Color' },
          { name: 'measurements' as const, label: 'Measurements' },
        ]).map(({ name, label, type }) => (
          <div key={name}>
            <label className="block text-sm font-medium text-charcoal mb-1">{label}</label>
            <input
              {...register(name)}
              type={type ?? 'text'}
              className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
            />
            {errors[name] && <p className="text-xs text-red-500 mt-1">{errors[name]?.message as string}</p>}
          </div>
        ))}

        <div>
          <label className="block text-sm font-medium text-charcoal mb-1">Description</label>
          <textarea
            {...register('description')}
            rows={5}
            className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-charcoal mb-1">Defects / Notes</label>
          <textarea {...register('defects')} rows={2} className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest resize-none" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Condition</label>
            <select {...register('condition')} className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest bg-white">
              {(['BrandNew', 'LikeNew', 'Excellent', 'Good', 'Fair'] as const).map((c) => (
                <option key={c} value={c}>{c === 'BrandNew' ? 'Brand New' : c === 'LikeNew' ? 'Like New' : c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Category</label>
            <select {...register('categoryId')} className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest bg-white">
              <option value="">Select…</option>
              {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        {brands && brands.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Brand <span className="text-charcoal/40">(optional)</span></label>
            <select {...register('brandId')} className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest bg-white">
              <option value="">No brand</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input {...register('isNegotiable')} id="negotiable" type="checkbox" className="accent-forest" />
          <label htmlFor="negotiable" className="text-sm text-charcoal">Price is negotiable</label>
        </div>

        {mutation.isError && <p className="text-sm text-red-500">Something went wrong.</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="flex-1 bg-forest text-white py-3 rounded-lg font-medium hover:bg-forest/90 disabled:opacity-50 transition-colors"
          >
            {mutation.isPending ? 'Saving…' : 'Save changes'}
          </button>
          <button
            type="button"
            onClick={() => router.push('/account/listings')}
            className="px-6 py-3 rounded-lg border border-charcoal/20 text-sm font-medium text-charcoal hover:bg-charcoal/5 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

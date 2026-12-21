'use client';

import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/apiClient';
import type { Category } from '@/types';
import { brandService } from '@/services/brandService';

const schema = z.object({
  title: z.string().min(5, 'Too short'),
  description: z.string().min(20, 'Too short'),
  price: z.preprocess((v) => parseFloat(String(v)), z.number().positive('Must be positive')),
  isNegotiable: z.boolean(),
  condition: z.enum(['BrandNew', 'LikeNew', 'Excellent', 'Good', 'Fair']),
  categoryId: z.string().min(1, 'Select a category'),
  brandId: z.string().optional(),
  city: z.string().optional(),
  size: z.string().optional(),
  color: z.string().optional(),
  measurements: z.string().optional(),
  defects: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function NewListingPage() {
  const router = useRouter();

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
    defaultValues: { isNegotiable: false, condition: 'Good' },
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) => api.post<{ id: string }>('/api/v1/products', data),
    onSuccess: (res) => router.push(`/account/listings/${res.id}/edit`),
  });

  const fields: { name: keyof FormData; label: string; type?: string }[] = [
    { name: 'title', label: 'Title' },
    { name: 'price', label: 'Price (PKR)', type: 'number' },
    { name: 'city', label: 'City' },
    { name: 'size', label: 'Size' },
    { name: 'color', label: 'Color' },
    { name: 'measurements', label: 'Measurements' },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-charcoal mb-8">New Listing</h1>

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-5">
        {fields.map(({ name, label, type }) => (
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
          {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-charcoal mb-1">Defects / Notes</label>
          <textarea
            {...register('defects')}
            rows={2}
            className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Condition</label>
            <select
              {...register('condition')}
              className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest bg-white"
            >
              {(['BrandNew', 'LikeNew', 'Excellent', 'Good', 'Fair'] as const).map((c) => (
                <option key={c} value={c}>{c === 'BrandNew' ? 'Brand New' : c === 'LikeNew' ? 'Like New' : c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Category</label>
            <select
              {...register('categoryId')}
              className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest bg-white"
            >
              <option value="">Select…</option>
              {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {errors.categoryId && <p className="text-xs text-red-500 mt-1">{errors.categoryId.message}</p>}
          </div>
        </div>

        {brands && brands.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Brand <span className="text-charcoal/40">(optional)</span></label>
            <select
              {...register('brandId')}
              className="w-full border border-charcoal/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest bg-white"
            >
              <option value="">No brand</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input {...register('isNegotiable')} id="negotiable" type="checkbox" className="accent-forest" />
          <label htmlFor="negotiable" className="text-sm text-charcoal">Price is negotiable</label>
        </div>

        {mutation.isError && <p className="text-sm text-red-500">Something went wrong. Please try again.</p>}

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full bg-forest text-white py-3 rounded-lg font-medium hover:bg-forest/90 disabled:opacity-50 transition-colors"
        >
          {mutation.isPending ? 'Creating…' : 'Create Listing'}
        </button>
      </form>
    </div>
  );
}

'use client';

import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'motion/react';
import { api } from '@/lib/apiClient';
import type { Category } from '@/types';
import { brandService } from '@/services/brandService';

const schema = z.object({
  title:         z.string().min(5, 'At least 5 characters'),
  description:   z.string().min(20, 'At least 20 characters'),
  price:         z.preprocess((v) => parseFloat(String(v)), z.number().positive('Must be positive')),
  isNegotiable:  z.boolean(),
  condition:     z.enum(['BrandNew', 'LikeNew', 'Excellent', 'Good', 'Fair']),
  categoryId:    z.string().min(1, 'Select a category'),
  brandId:       z.string().optional(),
  city:          z.string().optional(),
  size:          z.string().optional(),
  color:         z.string().optional(),
  measurements:  z.string().optional(),
  defects:       z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const inputCls = 'w-full bg-stone-50 border-2 border-transparent rounded-xl px-4 py-3 text-sm font-medium text-charcoal placeholder:text-charcoal/30 focus:outline-none focus:border-forest focus:bg-white transition-all duration-200';
const labelCls = 'block text-xs font-semibold text-charcoal/50 uppercase tracking-wider mb-1.5';
const selectCls = `${inputCls} appearance-none cursor-pointer`;

const conditions = [
  { value: 'BrandNew',  label: 'Brand New',  hint: 'Never used, with tags' },
  { value: 'LikeNew',   label: 'Like New',   hint: 'Used once or twice' },
  { value: 'Excellent', label: 'Excellent',  hint: 'Minimal signs of wear' },
  { value: 'Good',      label: 'Good',       hint: 'Some wear, no damage' },
  { value: 'Fair',      label: 'Fair',       hint: 'Visible wear or minor flaws' },
] as const;

function SectionHeader({ step, title, subtitle }: { step: number; title: string; subtitle: string }) {
  return (
    <div className="flex items-start gap-4 mb-5">
      <div className="w-8 h-8 rounded-full bg-charcoal flex items-center justify-center shrink-0 mt-0.5">
        <span className="text-white text-xs font-bold">{step}</span>
      </div>
      <div>
        <h2 className="font-semibold text-charcoal">{title}</h2>
        <p className="text-xs text-charcoal/40 mt-0.5">{subtitle}</p>
      </div>
    </div>
  );
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <motion.p
      initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
      className="mt-1.5 text-xs text-red-500"
    >
      {msg}
    </motion.p>
  );
}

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
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: { isNegotiable: false, condition: 'Good' },
  });

  const selectedCondition = watch('condition');

  const mutation = useMutation({
    mutationFn: (data: FormData) => api.post<{ id: string }>('/api/v1/products', data),
    onSuccess: (res) => router.push(`/account/listings/${res.id}/edit`),
  });

  const sections = [0, 1, 2, 3];

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <h1 className="font-display text-3xl font-semibold text-charcoal mb-1">New Listing</h1>
        <p className="text-sm text-charcoal/50 mb-10">Fill in the details below — it only takes 2 minutes.</p>
      </motion.div>

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-10">

        {/* ── Section 1: Basics ──────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white rounded-2xl p-6 shadow-sm"
        >
          <SectionHeader step={1} title="Basic Details" subtitle="Title, price and category" />

          <div className="space-y-4">
            <div>
              <label className={labelCls}>Title</label>
              <input {...register('title')} className={inputCls} placeholder="e.g. Zara floral midi dress, size S" />
              <FieldError msg={errors.title?.message} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Price (PKR)</label>
                <input {...register('price')} type="number" min={0} className={inputCls} placeholder="3500" />
                <FieldError msg={errors.price?.message} />
              </div>
              <div>
                <label className={labelCls}>Category</label>
                <select {...register('categoryId')} className={selectCls}>
                  <option value="">Select…</option>
                  {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <FieldError msg={errors.categoryId?.message} />
              </div>
            </div>

            {brands && brands.length > 0 && (
              <div>
                <label className={labelCls}>Brand <span className="normal-case font-normal text-charcoal/30">(optional)</span></label>
                <select {...register('brandId')} className={selectCls}>
                  <option value="">No brand</option>
                  {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            )}

            <label className="flex items-center gap-3 p-3.5 bg-stone-50 rounded-xl cursor-pointer group hover:bg-stone-100 transition-colors">
              <input {...register('isNegotiable')} type="checkbox" className="w-4 h-4 accent-forest rounded" />
              <div>
                <p className="text-sm font-medium text-charcoal">Price is negotiable</p>
                <p className="text-xs text-charcoal/40">Buyers can send you offers</p>
              </div>
            </label>
          </div>
        </motion.div>

        {/* ── Section 2: Condition ──────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18 }}
          className="bg-white rounded-2xl p-6 shadow-sm"
        >
          <SectionHeader step={2} title="Condition" subtitle="Be honest — buyers appreciate transparency" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {conditions.map(({ value, label, hint }) => {
              const checked = selectedCondition === value;
              return (
                <label
                  key={value}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all duration-150 ${
                    checked ? 'border-forest bg-forest/5' : 'border-charcoal/10 hover:border-charcoal/25'
                  }`}
                >
                  <input {...register('condition')} type="radio" value={value} className="mt-0.5 accent-forest" />
                  <div>
                    <p className="text-sm font-semibold text-charcoal">{label}</p>
                    <p className="text-xs text-charcoal/40 mt-0.5">{hint}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </motion.div>

        {/* ── Section 3: Description ──────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.26 }}
          className="bg-white rounded-2xl p-6 shadow-sm"
        >
          <SectionHeader step={3} title="Description" subtitle="Help buyers know exactly what they're getting" />

          <div className="space-y-4">
            <div>
              <label className={labelCls}>Description</label>
              <textarea
                {...register('description')}
                rows={5}
                className={`${inputCls} resize-none`}
                placeholder="Describe the item — fabric, fit, any flaws, occasion it was worn to…"
              />
              <FieldError msg={errors.description?.message} />
            </div>

            <div>
              <label className={labelCls}>Known defects <span className="normal-case font-normal text-charcoal/30">(optional)</span></label>
              <textarea
                {...register('defects')}
                rows={2}
                className={`${inputCls} resize-none`}
                placeholder="Small stain on left sleeve, missing button…"
              />
            </div>
          </div>
        </motion.div>

        {/* ── Section 4: Details ──────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.34 }}
          className="bg-white rounded-2xl p-6 shadow-sm"
        >
          <SectionHeader step={4} title="Extra Details" subtitle="Size, colour and location — all optional" />

          <div className="grid grid-cols-2 gap-4">
            {[
              { name: 'size' as const, label: 'Size', placeholder: 'S, M, 32x32, UK 8…' },
              { name: 'color' as const, label: 'Colour', placeholder: 'Navy blue, Ivory…' },
              { name: 'city' as const, label: 'City', placeholder: 'Karachi, Lahore…' },
              { name: 'measurements' as const, label: 'Measurements', placeholder: 'Bust 36", length 42"…' },
            ].map(({ name, label, placeholder }) => (
              <div key={name}>
                <label className={labelCls}>{label}</label>
                <input {...register(name)} className={inputCls} placeholder={placeholder} />
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Error + Submit ───────────────────────────────── */}
        {mutation.isError && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-3 rounded-xl"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
            Something went wrong. Please try again.
          </motion.div>
        )}

        <motion.button
          type="submit"
          disabled={mutation.isPending}
          className="w-full bg-charcoal text-white py-4 rounded-2xl font-semibold text-sm hover:bg-charcoal/90 disabled:opacity-50 transition-colors shadow-sm"
          whileTap={{ scale: 0.99 }}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.42 }}
        >
          {mutation.isPending ? 'Creating listing…' : 'Continue to upload photos →'}
        </motion.button>
      </form>
    </div>
  );
}

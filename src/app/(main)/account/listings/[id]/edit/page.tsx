'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import { api } from '@/lib/apiClient';
import { getCategoryConfig } from '@/lib/categoryConfig';
import CategorySelect, { type CategorySelection } from '@/components/shared/CategorySelect';
import type { ProductDetail, Category } from '@/types';
import ImageUploader from '@/components/shared/ImageUploader';
import { brandService } from '@/services/brandService';

// ─── Schema ──────────────────────────────────────────────────────────────────

const schema = z.object({
  title:        z.string().min(5, 'At least 5 characters'),
  description:  z.string().min(20, 'At least 20 characters').nullable(),
  price:        z.preprocess((v) => parseFloat(String(v)), z.number().positive()),
  isNegotiable: z.boolean(),
  condition:    z.enum(['BrandNew', 'LikeNew', 'Excellent', 'Good', 'Fair']),
  categoryId:   z.string().min(1, 'Select a category'),
  brandId:      z.string().optional().nullable(),
  city:         z.string().optional().nullable(),
  size:         z.string().optional().nullable(),
  color:        z.string().optional().nullable(),
  measurements: z.string().optional().nullable(),
  defects:      z.string().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

// ─── Shared styles ────────────────────────────────────────────────────────────

const inputCls = 'w-full bg-stone-50 border border-charcoal/12 rounded-xl px-4 py-3 text-sm text-charcoal placeholder:text-charcoal/30 focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent transition-all';
const labelCls = 'block text-xs font-semibold text-charcoal/50 uppercase tracking-wider mb-1.5';

function FieldError({ msg }: { msg?: string | null }) {
  if (!msg) return null;
  return <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-1.5 text-xs text-red-500">{msg}</motion.p>;
}

function SectionHeader({ label, description }: { label: string; description?: string }) {
  return (
    <div className="mb-5 pb-4 border-b border-charcoal/6">
      <h2 className="font-semibold text-charcoal text-base">{label}</h2>
      {description && <p className="text-xs text-charcoal/40 mt-0.5">{description}</p>}
    </div>
  );
}

// ─── Condition picker ─────────────────────────────────────────────────────────

const CONDITIONS = [
  { value: 'BrandNew',  label: 'Brand New',  hint: 'Never used, with tags' },
  { value: 'LikeNew',   label: 'Like New',   hint: 'Used once or twice' },
  { value: 'Excellent', label: 'Excellent',  hint: 'Minimal signs of wear' },
  { value: 'Good',      label: 'Good',       hint: 'Some wear, no damage' },
  { value: 'Fair',      label: 'Fair',       hint: 'Visible wear or minor flaws' },
] as const;

// ─── Size pill picker ─────────────────────────────────────────────────────────

function SizePillPicker({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(active ? '' : opt)}
            className={`min-w-[48px] px-3.5 py-2 rounded-xl text-sm font-semibold border-2 transition-all duration-150 ${
              active
                ? 'border-forest bg-forest text-white shadow-sm scale-[1.04]'
                : 'border-charcoal/10 bg-stone-50 text-charcoal/60 hover:border-charcoal/25 hover:text-charcoal hover:bg-white'
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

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
  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
  });

  const [catMeta, setCatMeta] = useState<CategorySelection | null>(null);

  const initialized = useRef(false);
  useEffect(() => {
    if (product && categories && !initialized.current) {
      initialized.current = true;
      // Seed catMeta from loaded category so item details section shows correctly
      outer: for (const parent of categories) {
        if (parent.id === product.categoryId) {
          setCatMeta({ categoryId: parent.id, parentName: parent.name, categoryName: parent.name });
          break;
        }
        for (const child of parent.subCategories ?? []) {
          if (child.id === product.categoryId) {
            setCatMeta({ categoryId: child.id, parentName: parent.name, categoryName: child.name });
            break outer;
          }
          for (const grand of child.subCategories ?? []) {
            if (grand.id === product.categoryId) {
              setCatMeta({ categoryId: grand.id, parentName: parent.name, groupName: child.name, categoryName: grand.name });
              break outer;
            }
          }
        }
      }
      reset({
        title:        product.title,
        description:  product.description,
        price:        product.price,
        isNegotiable: product.isNegotiable,
        condition:    product.condition as FormData['condition'],
        categoryId:   product.categoryId,
        brandId:      product.brandId ?? undefined,
        city:         product.city ?? undefined,
        size:         product.size ?? undefined,
        color:        product.color ?? undefined,
        measurements: product.measurements ?? undefined,
        defects:      product.defects ?? undefined,
      });
    }
  }, [product, categories, reset, setCatMeta]);

  const selectedCategoryId = watch('categoryId');
  const selectedCondition  = watch('condition');
  const selectedSize       = watch('size') ?? '';

  const catConfig = catMeta?.categoryId
    ? getCategoryConfig({ subcategoryName: catMeta.categoryName, parentName: catMeta.parentName, groupName: catMeta.groupName })
    : null;

  const mutation = useMutation({
    mutationFn: (data: FormData) => api.put<void>(`/api/v1/products/${id}`, data),
    onSuccess: () => router.push('/account/listings'),
  });

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-2xl p-6 shadow-sm animate-pulse space-y-3">
            <div className="h-4 w-32 bg-stone-200 rounded" />
            <div className="h-10 bg-stone-100 rounded-xl" />
            <div className="h-10 bg-stone-100 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-charcoal">Edit Listing</h1>
        <p className="text-sm text-charcoal/50 mt-1">Update your photos and details below.</p>
      </div>

      <div className="space-y-6">

        {/* ── Photos ──────────────────────────────────────── */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <SectionHeader label="Photos" description="First photo becomes the cover · Up to 8 photos" />
          <ImageUploader productId={id} />
        </div>

        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-6">

          {/* ── Category ────────────────────────────────────── */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <SectionHeader label="Category" description="Tell buyers exactly what type of item this is" />
            <CategorySelect
              categories={categories ?? []}
              value={selectedCategoryId ?? ''}
              onChange={(sel) => {
                setValue('categoryId', sel.categoryId, { shouldValidate: !!sel.categoryId });
                setValue('size', '');
                setCatMeta(sel);
              }}
              error={errors.categoryId?.message}
            />
            {errors.categoryId && !selectedCategoryId && (
              <p className="mt-2 text-xs text-red-500">{errors.categoryId.message}</p>
            )}
          </div>

          {/* ── Basics ──────────────────────────────────────── */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <SectionHeader label="Listing Details" />
            <div className="space-y-4">
              <div>
                <label className={labelCls}>Title</label>
                <input {...register('title')} className={inputCls} placeholder="e.g. Zara floral midi dress, size S" />
                <FieldError msg={errors.title?.message} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Price <span className="text-charcoal/30 normal-case font-normal">(PKR)</span></label>
                  <input {...register('price')} type="number" min={1} className={inputCls} placeholder="3,500" />
                  <FieldError msg={errors.price?.message} />
                </div>
                {brands && brands.length > 0 && (
                  <div>
                    <label className={labelCls}>Brand <span className="normal-case font-normal text-charcoal/30">(optional)</span></label>
                    <select {...register('brandId')} className={`${inputCls} appearance-none cursor-pointer`}>
                      <option value="">No specific brand</option>
                      {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-3 p-4 bg-stone-50 rounded-xl cursor-pointer hover:bg-stone-100 transition-colors border-2 border-transparent hover:border-charcoal/8">
                <input {...register('isNegotiable')} type="checkbox" className="w-4 h-4 accent-forest rounded" />
                <div>
                  <p className="text-sm font-medium text-charcoal">Price is negotiable</p>
                  <p className="text-xs text-charcoal/40 mt-0.5">Buyers will be able to send you offers</p>
                </div>
              </label>
            </div>
          </div>

          {/* ── Condition ───────────────────────────────────── */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <SectionHeader label="Condition" description="Be honest — buyers appreciate transparency" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CONDITIONS.map(({ value, label, hint }) => {
                const checked = selectedCondition === value;
                return (
                  <label
                    key={value}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all duration-150 ${
                      checked ? 'border-forest bg-forest/5' : 'border-charcoal/10 hover:border-charcoal/25'
                    }`}
                  >
                    <span className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${checked ? 'border-forest bg-forest' : 'border-charcoal/30'}`}>
                      {checked && <Check size={9} className="text-white" />}
                    </span>
                    <input {...register('condition')} type="radio" value={value} className="sr-only" />
                    <div>
                      <p className="text-sm font-semibold text-charcoal">{label}</p>
                      <p className="text-xs text-charcoal/40 mt-0.5">{hint}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* ── Category-specific details ────────────────────── */}
          <AnimatePresence mode="wait">
            {catConfig && (
              <motion.div
                key={catConfig.group}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-2xl p-6 shadow-sm"
              >
                <SectionHeader
                  label="Item Details"
                  description={
                  (catConfig.group === 'shoes' || catConfig.group === 'kids-shoes') ? 'Shoe size and colour' :
                  catConfig.group === 'bags' ? 'Colour, material and dimensions' :
                  (catConfig.group === 'kids' || catConfig.group === 'bottoms') ? 'Size and colour' :
                  'Size, colour and measurements'
                }
                />
                <div className="space-y-5">
                  <div>
                    <label className={labelCls}>{catConfig.sizeLabel}</label>
                    {catConfig.sizeOptions ? (
                      <SizePillPicker
                        options={catConfig.sizeOptions}
                        value={selectedSize}
                        onChange={(v) => setValue('size', v)}
                      />
                    ) : (
                      <input {...register('size')} className={inputCls} placeholder={catConfig.sizePlaceholder} />
                    )}
                  </div>

                  <div>
                    <label className={labelCls}>{catConfig.colorLabel} <span className="normal-case font-normal text-charcoal/30">(optional)</span></label>
                    <input {...register('color')} className={inputCls} placeholder="e.g. Navy blue, Ivory, Multicolour…" />
                  </div>

                  {catConfig.showMeasurements && (
                    <div>
                      <label className={labelCls}>Measurements <span className="normal-case font-normal text-charcoal/30">(optional)</span></label>
                      <input {...register('measurements')} className={inputCls} placeholder='e.g. Bust 36", Waist 28", Length 42"' />
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Description ─────────────────────────────────── */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <SectionHeader label="Description" description="Help buyers know exactly what they're getting" />
            <div className="space-y-4">
              <div>
                <label className={labelCls}>Description</label>
                <textarea {...register('description')} rows={5} className={`${inputCls} resize-none`}
                  placeholder="Describe the item — fabric, fit, any flaws, occasion it was worn to…" />
                <FieldError msg={errors.description?.message} />
              </div>
              <div>
                <label className={labelCls}>Known defects <span className="normal-case font-normal text-charcoal/30">(optional)</span></label>
                <textarea {...register('defects')} rows={2} className={`${inputCls} resize-none`}
                  placeholder="Small stain on left sleeve, missing button…" />
              </div>
            </div>
          </div>

          {/* ── Location ────────────────────────────────────── */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <SectionHeader label="Location" description="Helps buyers find items near them" />
            <div>
              <label className={labelCls}>City <span className="normal-case font-normal text-charcoal/30">(optional)</span></label>
              <input {...register('city')} className={inputCls} placeholder="e.g. Karachi, Lahore, Islamabad…" />
            </div>
          </div>

          {/* ── Error + Actions ───────────────────────────── */}
          {mutation.isError && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-3 rounded-xl"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
              Something went wrong. Please try again.
            </motion.div>
          )}

          <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex-1 bg-forest text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-forest/90 disabled:opacity-50 transition-colors shadow-sm"
            >
              {mutation.isPending ? 'Saving…' : 'Save changes'}
            </button>
            <button
              type="button"
              onClick={() => router.push('/account/listings')}
              className="sm:w-32 py-3.5 rounded-xl border-2 border-charcoal/12 text-sm font-semibold text-charcoal/60 hover:bg-stone-50 hover:border-charcoal/20 transition-colors"
            >
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

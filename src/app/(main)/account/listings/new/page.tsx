'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'motion/react';
import Image from 'next/image';
import { ImageIcon, Upload, X, Check } from 'lucide-react';
import { api } from '@/lib/apiClient';
import { getCategoryConfig } from '@/lib/categoryConfig';
import CategorySelect, { type CategorySelection } from '@/components/shared/CategorySelect';
import type { Category } from '@/types';
import { brandService } from '@/services/brandService';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000';
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

// ─── Schema ──────────────────────────────────────────────────────────────────

const schema = z.object({
  title:        z.string().min(5, 'At least 5 characters'),
  description:  z.string().min(20, 'At least 20 characters'),
  price:        z.preprocess((v) => parseFloat(String(v)), z.number().positive('Must be a positive number')),
  isNegotiable: z.boolean(),
  condition:    z.enum(['BrandNew', 'LikeNew', 'Excellent', 'Good', 'Fair']),
  categoryId:   z.string().min(1, 'Please select a category'),
  brandId:      z.string().optional(),
  city:         z.string().optional(),
  size:         z.string().optional(),
  color:        z.string().optional(),
  measurements: z.string().optional(),
  defects:      z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const DEFAULTS: Partial<FormData> = { isNegotiable: false, condition: 'Good' };

// ─── Shared styles ────────────────────────────────────────────────────────────

const inputCls = 'w-full bg-stone-50 border border-charcoal/12 rounded-xl px-4 py-3 text-sm text-charcoal placeholder:text-charcoal/30 focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent transition-all';
const labelCls = 'block text-xs font-semibold text-charcoal/50 uppercase tracking-wider mb-1.5';

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-1.5 text-xs text-red-500">
      {msg}
    </motion.p>
  );
}

// ─── Local image staging ──────────────────────────────────────────────────────

interface StagedImage { file: File; previewUrl: string; }

function LocalImagePicker({ images, onAdd, onRemove }: {
  images: StagedImage[];
  onAdd: (files: FileList) => void;
  onRemove: (index: number) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canAdd = images.length < 8;

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    const invalid = Array.from(files).find((f) => !ALLOWED_TYPES.includes(f.type));
    if (invalid) { setError('Only JPEG, PNG and WebP images are allowed.'); return; }
    const tooBig = Array.from(files).find((f) => f.size > 10 * 1024 * 1024);
    if (tooBig) { setError('Each image must be under 10 MB.'); return; }
    onAdd(files);
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <input ref={fileRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" multiple className="hidden"
        onChange={(e) => handleFiles(e.target.files)} disabled={!canAdd} />

      {images.length === 0 ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={`flex flex-col items-center justify-center gap-4 py-16 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 ${
            dragOver ? 'border-forest bg-forest/5' : 'border-charcoal/15 hover:border-forest hover:bg-forest/5'
          }`}
        >
          <div className="w-16 h-16 rounded-2xl bg-stone-100 flex items-center justify-center">
            <ImageIcon className="w-8 h-8 text-charcoal/25" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-charcoal">Drop photos here</p>
            <p className="text-xs text-charcoal/40 mt-1">or click to browse · JPEG, PNG, WebP up to 10 MB each</p>
            <p className="text-xs text-charcoal/30 mt-0.5">Up to 8 photos · First photo becomes the cover</p>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`grid grid-cols-3 sm:grid-cols-4 gap-3 p-1 rounded-2xl transition-all ${dragOver ? 'ring-2 ring-forest ring-offset-2' : ''}`}
        >
          {images.map((img, idx) => (
            <div key={img.previewUrl} className="relative aspect-square rounded-xl overflow-hidden bg-stone-100 group">
              <Image src={img.previewUrl} alt={`Photo ${idx + 1}`} fill className="object-cover" sizes="200px" />
              {idx === 0 && (
                <span className="absolute top-2 left-2 text-[9px] font-bold bg-forest text-white px-2 py-0.5 rounded-full uppercase tracking-widest shadow-sm">Cover</span>
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
              <button
                type="button"
                onClick={() => onRemove(idx)}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {canAdd && (
            <label className="relative aspect-square rounded-xl border-2 border-dashed border-charcoal/15 flex flex-col items-center justify-center cursor-pointer hover:border-forest hover:bg-forest/5 transition-all">
              <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" multiple className="hidden"
                onChange={(e) => handleFiles(e.target.files)} />
              <Upload className="w-5 h-5 text-charcoal/25" />
              <span className="text-xs text-charcoal/40 mt-1.5 font-medium">Add more</span>
            </label>
          )}
        </div>
      )}

      <div className="flex items-center justify-between mt-2.5">
        <p className="text-xs text-charcoal/40">{images.length}/8 photos</p>
        {images.length > 0 && canAdd && (
          <button type="button" onClick={() => fileRef.current?.click()}
            className="text-xs font-medium text-forest hover:underline flex items-center gap-1">
            <Upload size={12} /> Add more
          </button>
        )}
      </div>

      {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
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
            className={`relative min-w-[48px] px-3.5 py-2 rounded-xl text-sm font-semibold border-2 transition-all duration-150 ${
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

// ─── Section header ───────────────────────────────────────────────────────────

function SectionHeader({ label, description }: { label: string; description?: string }) {
  return (
    <div className="mb-5 pb-4 border-b border-charcoal/6">
      <h2 className="font-semibold text-charcoal text-base">{label}</h2>
      {description && <p className="text-xs text-charcoal/40 mt-0.5">{description}</p>}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function NewListingPage() {
  const router = useRouter();
  const [stagedImages, setStagedImages] = useState<StagedImage[]>([]);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);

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
    defaultValues: DEFAULTS,
  });

  // Reset form on every mount to prevent bfcache stale state
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { reset(DEFAULTS); setStagedImages([]); }, []);

  const selectedCategoryId = watch('categoryId');
  const selectedCondition  = watch('condition');
  const selectedSize       = watch('size') ?? '';
  const [catMeta, setCatMeta] = useState<CategorySelection | null>(null);

  const catConfig = catMeta?.categoryId
    ? getCategoryConfig({ subcategoryName: catMeta.categoryName, parentName: catMeta.parentName, groupName: catMeta.groupName })
    : null;

  // Reset size when category changes
  const prevCatId = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (prevCatId.current !== selectedCategoryId) {
      prevCatId.current = selectedCategoryId;
      setValue('size', '');
    }
  }, [selectedCategoryId, setValue]);

  function addImages(files: FileList) {
    const toAdd = Array.from(files).slice(0, 8 - stagedImages.length);
    const newImages = toAdd.map((file) => ({ file, previewUrl: URL.createObjectURL(file) }));
    setStagedImages((prev) => [...prev, ...newImages]);
  }

  function removeImage(idx: number) {
    setStagedImages((prev) => {
      URL.revokeObjectURL(prev[idx].previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  }

  const mutation = useMutation({
    mutationFn: async (data: FormData & { publish: boolean }) => {
      // 1. Create the product (as Draft)
      const { id: productId } = await api.post<{ id: string }>('/api/v1/products', data);

      // 2. Upload staged images
      if (stagedImages.length > 0) {
        const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
        for (let i = 0; i < stagedImages.length; i++) {
          setUploadProgress(`Uploading photo ${i + 1} of ${stagedImages.length}…`);
          const fd = new FormData();
          fd.append('file', stagedImages[i].file);
          const res = await fetch(`${API_BASE}/api/v1/products/${productId}/images`, {
            method: 'POST',
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            body: fd,
          });
          if (!res.ok) throw new Error(await res.text().catch(() => 'Image upload failed.'));
        }
      }

      // 3. Publish if requested
      if (data.publish) {
        await api.post<void>(`/api/v1/products/${productId}/publish`, {});
      }

      return { productId };
    },
    onSuccess: () => {
      setUploadProgress(null);
      stagedImages.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      reset(DEFAULTS);
      setStagedImages([]);
      router.push('/account/listings');
    },
    onError: () => setUploadProgress(null),
  });

  function submit(publish: boolean) {
    handleSubmit((data) => mutation.mutate({ ...data, publish }))();
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-charcoal">New Listing</h1>
        <p className="text-sm text-charcoal/50 mt-1">Upload photos and fill in the details below.</p>
      </div>

      <div className="space-y-6">

        {/* ── Photos ──────────────────────────────────────── */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <SectionHeader label="Photos" description="First photo becomes the cover · Up to 8 photos" />
          <LocalImagePicker images={stagedImages} onAdd={addImages} onRemove={removeImage} />
        </div>

        {/* ── Category ────────────────────────────────────── */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <SectionHeader label="Category" description="Tell buyers exactly what type of item this is" />
          <CategorySelect
            categories={categories ?? []}
            value={selectedCategoryId ?? ''}
            onChange={(sel) => {
              setValue('categoryId', sel.categoryId, { shouldValidate: !!sel.categoryId });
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
                {/* Size — pill picker or free text */}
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

                {/* Colour */}
                <div>
                  <label className={labelCls}>{catConfig.colorLabel} <span className="normal-case font-normal text-charcoal/30">(optional)</span></label>
                  <input {...register('color')} className={inputCls} placeholder="e.g. Navy blue, Ivory, Multicolour…" />
                </div>

                {/* Measurements — only for clothing */}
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

        {/* ── Error ───────────────────────────────────────── */}
        {mutation.isError && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-3 rounded-xl"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
            Something went wrong. Please try again.
          </motion.div>
        )}

        {/* ── Submit ──────────────────────────────────────── */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          {uploadProgress && (
            <div className="flex items-center gap-2 text-sm text-charcoal/60 mb-4">
              <div className="w-4 h-4 border-2 border-forest border-t-transparent rounded-full animate-spin shrink-0" />
              {uploadProgress}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => submit(true)}
              disabled={mutation.isPending}
              className="flex-1 bg-forest text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-forest/90 disabled:opacity-50 transition-colors shadow-sm"
            >
              {mutation.isPending ? 'Publishing…' : 'Publish Listing'}
            </button>
            <button
              type="button"
              onClick={() => submit(false)}
              disabled={mutation.isPending}
              className="sm:w-40 py-3.5 rounded-xl border-2 border-charcoal/12 text-sm font-semibold text-charcoal/60 hover:bg-stone-50 hover:border-charcoal/20 disabled:opacity-40 transition-colors"
            >
              Save as Draft
            </button>
          </div>
          <p className="text-xs text-charcoal/35 mt-3 text-center">
            Draft listings are only visible to you until you publish them.
          </p>
        </div>

      </div>
    </div>
  );
}

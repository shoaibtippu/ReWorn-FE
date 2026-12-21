'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/apiClient';

interface ProductImage {
  id: string;
  url: string;
  isCover: boolean;
  sortOrder: number;
}

interface Props {
  productId: string;
}

export default function ImageUploader({ productId }: Props) {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: images } = useQuery({
    queryKey: ['product-images', productId],
    queryFn: () => api.get<ProductImage[]>(`/api/v1/products/${productId}/images`),
    enabled: !!productId,
  });

  const deleteMutation = useMutation({
    mutationFn: (imageId: string) => api.delete<void>(`/api/v1/products/${productId}/images/${imageId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['product-images', productId] }),
  });

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setError('Only JPEG, PNG and WebP images are allowed.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be under 10 MB.');
      return;
    }

    setError(null);
    setUploading(true);

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000'}/api/v1/products/${productId}/images`,
        {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        }
      );

      if (!res.ok) {
        const msg = await res.text().catch(() => 'Upload failed.');
        setError(msg);
        return;
      }

      await qc.invalidateQueries({ queryKey: ['product-images', productId] });
    } catch {
      setError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-charcoal mb-3">Photos</label>

      <div className="flex flex-wrap gap-3">
        {images?.map((img) => (
          <div key={img.id} className="relative w-24 h-24 rounded-lg overflow-hidden border border-charcoal/15 group">
            <Image src={img.url} alt="Product image" fill className="object-cover" />
            {img.isCover && (
              <span className="absolute bottom-0 left-0 right-0 text-center text-[10px] bg-forest/80 text-white py-0.5">
                Cover
              </span>
            )}
            <button
              type="button"
              onClick={() => deleteMutation.mutate(img.id)}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs items-center justify-center hidden group-hover:flex"
            >
              ×
            </button>
          </div>
        ))}

        {(images?.length ?? 0) < 8 && (
          <label className="w-24 h-24 rounded-lg border-2 border-dashed border-charcoal/20 flex flex-col items-center justify-center cursor-pointer hover:border-forest hover:bg-forest/5 transition-colors">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
              disabled={uploading}
            />
            {uploading ? (
              <span className="text-xs text-charcoal/50">Uploading…</span>
            ) : (
              <>
                <span className="text-2xl text-charcoal/30">+</span>
                <span className="text-xs text-charcoal/40 mt-1">Add photo</span>
              </>
            )}
          </label>
        )}
      </div>

      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
      <p className="text-xs text-charcoal/40 mt-2">
        First image becomes the cover. Max 8 photos, 10 MB each. JPEG, PNG or WebP.
      </p>
    </div>
  );
}

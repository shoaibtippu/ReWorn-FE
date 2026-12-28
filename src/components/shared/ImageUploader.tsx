'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/apiClient';
import { Upload, X, ImageIcon } from 'lucide-react';

interface ProductImage {
  id: string;
  url: string;
  isCover: boolean;
  sortOrder: number;
}

interface Props {
  productId: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000';
const ALLOWED = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export default function ImageUploader({ productId }: Props) {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const { data: images } = useQuery({
    queryKey: ['product-images', productId],
    queryFn: () => api.get<ProductImage[]>(`/api/v1/products/${productId}/images`),
    enabled: !!productId,
  });

  const deleteMutation = useMutation({
    mutationFn: (imageId: string) => api.delete<void>(`/api/v1/products/${productId}/images/${imageId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['product-images', productId] }),
  });

  const uploadFile = useCallback(async (file: File) => {
    if (!ALLOWED.includes(file.type)) {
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

      const res = await fetch(`${API_BASE}/api/v1/products/${productId}/images`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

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
  }, [productId, qc]);

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;
    uploadFile(files[0]);
  }, [uploadFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const count = images?.length ?? 0;
  const canAdd = count < 8 && !uploading;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs font-semibold text-charcoal/50 uppercase tracking-wider">Photos</p>
          <p className="text-xs text-charcoal/40 mt-0.5">{count}/8 · First photo is the cover</p>
        </div>
        {canAdd && (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 text-xs font-semibold text-forest hover:text-forest/80 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            Add photos
          </button>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
        disabled={uploading || !canAdd}
      />

      {count === 0 && !uploading ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={`flex flex-col items-center justify-center gap-3 py-16 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 ${
            dragOver ? 'border-forest bg-forest/5' : 'border-charcoal/15 hover:border-forest hover:bg-forest/5'
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-stone-100 flex items-center justify-center">
            <ImageIcon className="w-7 h-7 text-charcoal/25" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-charcoal">Drop photos here</p>
            <p className="text-xs text-charcoal/40 mt-1">or click to browse — JPEG, PNG, WebP up to 10 MB each</p>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`grid grid-cols-3 sm:grid-cols-4 gap-3 p-1 rounded-2xl transition-all duration-200 ${
            dragOver ? 'ring-2 ring-forest ring-offset-2' : ''
          }`}
        >
          {images?.map((img, idx) => (
            <div key={img.id} className="relative aspect-square rounded-xl overflow-hidden bg-stone-100 group">
              <Image src={img.url} alt={`Photo ${idx + 1}`} fill className="object-cover" sizes="200px" />
              {idx === 0 && (
                <span className="absolute top-2 left-2 text-[9px] font-bold bg-forest text-white px-2 py-0.5 rounded-full uppercase tracking-widest shadow-sm">
                  Cover
                </span>
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-150" />
              <button
                type="button"
                onClick={() => deleteMutation.mutate(img.id)}
                disabled={deleteMutation.isPending}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 shadow-sm"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {uploading && (
            <div className="relative aspect-square rounded-xl border-2 border-dashed border-charcoal/15 bg-stone-50 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-forest border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {canAdd && (
            <label className="relative aspect-square rounded-xl border-2 border-dashed border-charcoal/15 flex flex-col items-center justify-center cursor-pointer hover:border-forest hover:bg-forest/5 transition-all duration-200">
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
                disabled={uploading}
              />
              <Upload className="w-5 h-5 text-charcoal/25" />
              <span className="text-xs text-charcoal/40 mt-1.5 font-medium">Add more</span>
            </label>
          )}
        </div>
      )}

      {error && (
        <p className="mt-3 text-xs text-red-500 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 inline-block" />
          {error}
        </p>
      )}
    </div>
  );
}

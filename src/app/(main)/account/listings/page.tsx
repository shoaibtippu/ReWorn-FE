'use client';

import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { Pencil, Trash2, Eye, EyeOff, CheckSquare, Upload, AlertTriangle, X } from 'lucide-react';
import { api } from '@/lib/apiClient';
import type { ProductSummary, ProductStatus } from '@/types';

type TabFilter = 'All' | ProductStatus;
const TABS: TabFilter[] = ['All', 'Active', 'Draft', 'Paused', 'Sold'];

interface DeleteModalProps {
  listing: ProductSummary;
  onConfirm: () => void;
  onCancel: () => void;
  isPending: boolean;
}

function DeleteModal({ listing, onConfirm, onCancel, isPending }: DeleteModalProps) {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const confirmed = input === 'Delete';

  useEffect(() => {
    // Small delay so the animation settles before focus
    const t = setTimeout(() => inputRef.current?.focus(), 120);
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onCancel(); }
    document.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); document.removeEventListener('keydown', onKey); };
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onCancel}
      />

      {/* Dialog */}
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
        className="relative bg-white w-full sm:max-w-[440px] rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl"
      >
        {/* Red accent bar */}
        <div className="h-1 w-full bg-gradient-to-r from-red-400 via-red-500 to-rose-500" />

        <div className="p-6 sm:p-7">
          {/* Close */}
          <button
            onClick={onCancel}
            className="absolute top-5 right-5 p-1.5 rounded-full text-charcoal/30 hover:text-charcoal/70 hover:bg-charcoal/8 transition-colors"
          >
            <X size={16} />
          </button>

          {/* Icon + heading */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mb-4">
              <Trash2 size={24} className="text-red-500" />
            </div>
            <h3 className="font-display text-xl font-semibold text-charcoal">Delete this listing?</h3>
            <p className="text-sm text-charcoal/55 mt-2 leading-relaxed max-w-xs">
              <span className="font-medium text-charcoal">"{listing.title}"</span> will be permanently removed.
              This cannot be undone.
            </p>
          </div>

          {/* Divider */}
          <div className="border-t border-charcoal/6 mb-5" />

          {/* Confirmation input */}
          <div className="mb-6">
            <p className="text-xs text-charcoal/50 text-center mb-3">
              Type{' '}
              <span className="font-mono font-bold text-charcoal tracking-wide bg-red-50 text-red-600 px-2 py-0.5 rounded-md border border-red-100">
                Delete
              </span>{' '}
              to confirm
            </p>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && confirmed && !isPending) onConfirm(); }}
              placeholder="Type Delete here…"
              autoComplete="off"
              spellCheck={false}
              className={`w-full border rounded-xl px-4 py-3 text-sm text-center tracking-wide font-medium focus:outline-none transition-all ${
                input.length > 0 && !confirmed
                  ? 'border-red-300 bg-red-50/40 focus:ring-2 focus:ring-red-300'
                  : confirmed
                  ? 'border-green-300 bg-green-50/40 focus:ring-2 focus:ring-green-300'
                  : 'border-charcoal/20 focus:ring-2 focus:ring-charcoal/20'
              }`}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 py-3 rounded-xl border border-charcoal/15 text-sm font-medium text-charcoal/70 hover:bg-charcoal/5 hover:border-charcoal/25 transition-all"
            >
              Cancel
            </button>
            <motion.button
              onClick={onConfirm}
              disabled={!confirmed || isPending}
              animate={confirmed ? { scale: [1, 1.02, 1] } : {}}
              transition={{ duration: 0.25 }}
              className="flex-1 py-3 rounded-xl text-sm font-semibold transition-all disabled:cursor-not-allowed
                bg-red-500 text-white hover:bg-red-600 active:bg-red-700
                disabled:bg-charcoal/10 disabled:text-charcoal/30"
            >
              {isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-3.5 w-3.5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Deleting…
                </span>
              ) : 'Delete listing'}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function MyListingsPage() {
  const qc = useQueryClient();
  const [deletingListing, setDeletingListing] = useState<ProductSummary | null>(null);
  const [tab, setTab] = useState<TabFilter>('All');

  const { data: listings, isLoading } = useQuery({
    queryKey: ['my-listings'],
    queryFn: () => api.get<ProductSummary[]>('/api/v1/products/my'),
  });

  const publishMutation = useMutation({
    mutationFn: (id: string) => api.post<void>(`/api/v1/products/${id}/publish`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-listings'] }),
  });

  const pauseMutation = useMutation({
    mutationFn: (id: string) => api.post<void>(`/api/v1/products/${id}/pause`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-listings'] }),
  });

  const soldMutation = useMutation({
    mutationFn: (id: string) => api.post<void>(`/api/v1/products/${id}/sold`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-listings'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete<void>(`/api/v1/products/${id}`),
    onSuccess: () => {
      setDeletingListing(null);
      qc.invalidateQueries({ queryKey: ['my-listings'] });
    },
  });

  const filtered = listings?.filter((p) => tab === 'All' || p.status === tab) ?? [];

  if (isLoading) return <div className="max-w-4xl mx-auto px-4 py-10 animate-pulse">Loading…</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-semibold text-charcoal">My Listings</h1>
        <Link
          href="/account/listings/new"
          className="bg-forest text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-forest/90 transition-colors"
        >
          + New Listing
        </Link>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 p-1 bg-stone-100 rounded-xl mb-6 w-fit flex-wrap">
        {TABS.map((t) => {
          const count = t === 'All' ? (listings?.length ?? 0) : (listings?.filter(p => p.status === t).length ?? 0);
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`relative px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                tab === t ? 'text-charcoal' : 'text-charcoal/50 hover:text-charcoal/70'
              }`}
            >
              {tab === t && (
                <motion.div
                  layoutId="listings-tab"
                  className="absolute inset-0 bg-white rounded-lg shadow-sm"
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                />
              )}
              <span className="relative">
                {t}
                {count > 0 && (
                  <span className={`ml-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                    tab === t ? 'bg-forest/10 text-forest' : 'bg-charcoal/10 text-charcoal/50'
                  }`}>
                    {count}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {deletingListing && (
          <DeleteModal
            listing={deletingListing}
            onConfirm={() => deleteMutation.mutate(deletingListing.id)}
            onCancel={() => setDeletingListing(null)}
            isPending={deleteMutation.isPending}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
        >
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-charcoal/50">
              {tab === 'All' ? (
                <>
                  <p className="mb-4">You have no listings yet.</p>
                  <Link href="/account/listings/new" className="text-forest font-medium hover:underline">Create your first listing</Link>
                </>
              ) : (
                <p>No {tab.toLowerCase()} listings.</p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((p) => (
                <div key={p.id} className="bg-white rounded-xl border border-charcoal/8 p-4 flex gap-4 items-center">
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-charcoal/5">
                    {p.coverImageUrl ? (
                      <Image src={p.coverImageUrl} alt={p.title} fill className="object-cover" />
                    ) : (
                      <span className="text-xs text-charcoal/30 flex items-center justify-center h-full">No img</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-charcoal line-clamp-1">{p.title}</p>
                    <p className="text-sm text-charcoal/60">PKR {p.price.toLocaleString()}</p>
                    <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${
                      p.status === 'Active' ? 'bg-forest/10 text-forest' :
                      p.status === 'Sold'   ? 'bg-tan/20 text-amber-700' :
                      p.status === 'Paused' ? 'bg-blue-50 text-blue-500' :
                      'bg-charcoal/8 text-charcoal/50'
                    }`}>{p.status}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {p.status === 'Draft' && (
                      <button
                        onClick={() => publishMutation.mutate(p.id)}
                        disabled={publishMutation.isPending}
                        title="Publish"
                        className="p-2 rounded-lg bg-forest/10 text-forest hover:bg-forest/20 transition-colors disabled:opacity-40"
                      >
                        <Upload size={15} />
                      </button>
                    )}
                    {p.status === 'Active' && (
                      <>
                        <button
                          onClick={() => pauseMutation.mutate(p.id)}
                          disabled={pauseMutation.isPending}
                          title="Pause listing"
                          className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors disabled:opacity-40"
                        >
                          <EyeOff size={15} />
                        </button>
                        <button
                          onClick={() => soldMutation.mutate(p.id)}
                          disabled={soldMutation.isPending}
                          title="Mark as Sold"
                          className="p-2 rounded-lg bg-tan/20 text-amber-700 hover:bg-tan/30 transition-colors disabled:opacity-40"
                        >
                          <CheckSquare size={15} />
                        </button>
                      </>
                    )}
                    {p.status === 'Paused' && (
                      <button
                        onClick={() => publishMutation.mutate(p.id)}
                        disabled={publishMutation.isPending}
                        title="Re-publish"
                        className="p-2 rounded-lg bg-forest/10 text-forest hover:bg-forest/20 transition-colors disabled:opacity-40"
                      >
                        <Eye size={15} />
                      </button>
                    )}
                    {p.status !== 'Sold' && (
                      <Link
                        href={`/account/listings/${p.id}/edit`}
                        title="Edit listing"
                        className="p-2 rounded-lg bg-charcoal/8 text-charcoal hover:bg-charcoal/15 transition-colors"
                      >
                        <Pencil size={15} />
                      </Link>
                    )}
                    <button
                      onClick={() => setDeletingListing(p)}
                      title="Delete listing"
                      className="p-2 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

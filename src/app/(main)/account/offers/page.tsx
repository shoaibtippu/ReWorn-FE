'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { Pencil, X, Check, ArrowLeftRight, XCircle, Undo2 } from 'lucide-react';
import { offerService, type OfferItem } from '@/services/offerService';

const STATUS_COLORS: Record<string, string> = {
  Pending:   'bg-amber-50 text-amber-700',
  Accepted:  'bg-forest/10 text-forest',
  Rejected:  'bg-red-50 text-red-500',
  Withdrawn: 'bg-charcoal/5 text-charcoal/40',
  Countered: 'bg-blue-50 text-blue-600',
};

function formatPKR(n: number) { return `PKR ${n.toLocaleString('en-PK')}`; }

function SentOffers() {
  const qc = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editMessage, setEditMessage] = useState('');

  const { data: offers, isLoading } = useQuery({
    queryKey: ['my-offers'],
    queryFn: offerService.getMyOffers,
  });

  const withdrawMutation = useMutation({
    mutationFn: (id: string) => offerService.withdraw(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-offers'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, amount, message }: { id: string; amount: number; message?: string }) =>
      offerService.updateOffer(id, amount, message),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-offers'] });
      setEditingId(null);
    },
  });

  function startEdit(offer: OfferItem) {
    setEditingId(offer.id);
    setEditAmount(String(offer.amount));
    setEditMessage(offer.message ?? '');
  }

  if (isLoading) return <div className="py-10 text-center text-charcoal/40 animate-pulse">Loading…</div>;

  if (!offers?.length)
    return (
      <div className="text-center py-16 text-charcoal/50">
        <p className="mb-4">You haven't made any offers yet.</p>
        <Link href="/products" className="text-forest font-medium hover:underline">Browse listings</Link>
      </div>
    );

  return (
    <div className="space-y-3">
      {offers.map((offer) => (
        <div key={offer.id} className="bg-white rounded-xl border border-charcoal/8 p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <Link href={`/products/${offer.productId}`} className="text-sm font-medium text-charcoal hover:text-forest transition-colors line-clamp-1">
                {offer.productTitle}
              </Link>
              <p className="text-sm text-charcoal/60 mt-0.5">
                Offered: <span className="font-semibold text-charcoal">{formatPKR(offer.amount)}</span>
              </p>
              {offer.message && <p className="text-xs text-charcoal/50 mt-0.5 italic">"{offer.message}"</p>}
              <p className="text-xs text-charcoal/40 mt-1">
                {new Date(offer.createdAt).toLocaleDateString('en-PK', { dateStyle: 'medium' })}
              </p>
            </div>

            <div className="flex flex-col items-end gap-2 shrink-0">
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${STATUS_COLORS[offer.status] ?? 'bg-charcoal/5 text-charcoal/50'}`}>
                {offer.status}
              </span>
              {offer.status === 'Pending' && (
                <div className="flex gap-1.5">
                  <button
                    onClick={() => startEdit(offer)}
                    title="Edit offer"
                    className="p-1.5 rounded-lg bg-charcoal/8 text-charcoal hover:bg-charcoal/15 transition-colors"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => withdrawMutation.mutate(offer.id)}
                    disabled={withdrawMutation.isPending}
                    title="Withdraw offer"
                    className="p-1.5 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 transition-colors disabled:opacity-40"
                  >
                    <Undo2 size={13} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Inline edit form */}
          <AnimatePresence>
            {editingId === offer.id && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 pt-3 border-t border-charcoal/8 space-y-2 overflow-hidden"
              >
                <input
                  type="number"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  placeholder="New amount (PKR)"
                  className="w-full border border-charcoal/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
                />
                <input
                  type="text"
                  value={editMessage}
                  onChange={(e) => setEditMessage(e.target.value)}
                  placeholder="Message (optional)"
                  className="w-full border border-charcoal/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
                />
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => updateMutation.mutate({ id: offer.id, amount: Number(editAmount), message: editMessage || undefined })}
                    disabled={!editAmount || updateMutation.isPending}
                    className="flex items-center gap-1.5 text-xs bg-forest text-white font-medium px-3 py-1.5 rounded-lg disabled:opacity-40 hover:bg-forest/90 transition-colors"
                  >
                    <Check size={12} /> Save
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="flex items-center gap-1.5 text-xs text-charcoal/50 hover:text-charcoal px-3 py-1.5 rounded-lg border border-charcoal/15 transition-colors"
                  >
                    <X size={12} /> Cancel
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

function ReceivedOffers() {
  const qc = useQueryClient();
  const [counterState, setCounterState] = useState<{ id: string; amount: string; message: string } | null>(null);

  const { data: offers, isLoading } = useQuery({
    queryKey: ['received-offers'],
    queryFn: offerService.getReceivedOffers,
  });

  const respondMutation = useMutation({
    mutationFn: ({ id, action, counterAmount, counterMessage }: {
      id: string; action: 'accept' | 'reject' | 'counter'; counterAmount?: number; counterMessage?: string;
    }) => offerService.respond(id, action, counterAmount, counterMessage),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['received-offers'] });
      setCounterState(null);
    },
  });

  if (isLoading) return <div className="py-10 text-center text-charcoal/40 animate-pulse">Loading…</div>;

  if (!offers?.length)
    return (
      <div className="text-center py-16 text-charcoal/50">
        <p>No offers received yet.</p>
        <p className="text-sm mt-2 text-charcoal/40">When buyers make offers on your listings, they'll appear here.</p>
      </div>
    );

  return (
    <div className="space-y-3">
      {offers.map((offer: OfferItem) => (
        <div key={offer.id} className="bg-white rounded-xl border border-charcoal/8 p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <Link href={`/products/${offer.productId}`} className="text-sm font-medium text-charcoal hover:text-forest transition-colors line-clamp-1">
                {offer.productTitle}
              </Link>
              <p className="text-sm text-charcoal/60 mt-0.5">
                From <span className="font-medium text-charcoal">{offer.buyerDisplayName}</span>
                {' · '}
                <span className="font-semibold text-charcoal">{formatPKR(offer.amount)}</span>
              </p>
              {offer.message && <p className="text-xs text-charcoal/50 mt-0.5 italic">"{offer.message}"</p>}
              <p className="text-xs text-charcoal/40 mt-1">
                {new Date(offer.createdAt).toLocaleDateString('en-PK', { dateStyle: 'medium' })}
              </p>
            </div>
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium shrink-0 ${STATUS_COLORS[offer.status] ?? 'bg-charcoal/5 text-charcoal/50'}`}>
              {offer.status}
            </span>
          </div>

          {offer.status === 'Pending' && (
            <div className="mt-3 pt-3 border-t border-charcoal/5">
              {counterState?.id === offer.id ? (
                <div className="space-y-2">
                  <input
                    type="number"
                    placeholder="Counter amount (PKR)"
                    value={counterState.amount}
                    onChange={(e) => setCounterState({ ...counterState, amount: e.target.value })}
                    className="w-full border border-charcoal/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
                  />
                  <input
                    type="text"
                    placeholder="Optional message"
                    value={counterState.message}
                    onChange={(e) => setCounterState({ ...counterState, message: e.target.value })}
                    className="w-full border border-charcoal/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => respondMutation.mutate({
                        id: offer.id, action: 'counter',
                        counterAmount: Number(counterState.amount),
                        counterMessage: counterState.message || undefined,
                      })}
                      disabled={!counterState.amount || respondMutation.isPending}
                      className="flex items-center gap-1.5 flex-1 justify-center text-xs bg-forest text-white font-medium py-2 rounded-lg disabled:opacity-40 hover:bg-forest/90 transition-colors"
                    >
                      <ArrowLeftRight size={12} /> Send Counter
                    </button>
                    <button
                      onClick={() => setCounterState(null)}
                      className="flex items-center gap-1.5 text-xs text-charcoal/50 hover:text-charcoal px-3 py-2 rounded-lg border border-charcoal/15 transition-colors"
                    >
                      <X size={12} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => respondMutation.mutate({ id: offer.id, action: 'accept' })}
                    disabled={respondMutation.isPending}
                    className="flex items-center gap-1.5 text-xs bg-forest/10 text-forest font-medium px-4 py-2 rounded-lg hover:bg-forest/20 transition-colors disabled:opacity-40"
                  >
                    <Check size={13} /> Accept
                  </button>
                  <button
                    onClick={() => setCounterState({ id: offer.id, amount: '', message: '' })}
                    className="flex items-center gap-1.5 text-xs bg-blue-50 text-blue-600 font-medium px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <ArrowLeftRight size={13} /> Counter
                  </button>
                  <button
                    onClick={() => respondMutation.mutate({ id: offer.id, action: 'reject' })}
                    disabled={respondMutation.isPending}
                    className="flex items-center gap-1.5 text-xs bg-red-50 text-red-500 font-medium px-4 py-2 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-40"
                  >
                    <XCircle size={13} /> Reject
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function MyOffersPage() {
  const [tab, setTab] = useState<'sent' | 'received'>('sent');

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-charcoal mb-6">Offers</h1>

      <div className="flex gap-1 p-1 bg-stone-100 rounded-xl mb-6 w-fit">
        {(['sent', 'received'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`relative px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t ? 'text-charcoal' : 'text-charcoal/50 hover:text-charcoal/70'
            }`}
          >
            {tab === t && (
              <motion.div
                layoutId="offers-tab"
                className="absolute inset-0 bg-white rounded-lg shadow-sm"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
            <span className="relative capitalize">{t}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          {tab === 'sent' ? <SentOffers /> : <ReceivedOffers />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

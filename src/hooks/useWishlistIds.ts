'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import { api } from '@/lib/apiClient';
import type { ProductSummary } from '@/types';

export function useWishlistIds() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['wishlist-ids'],
    queryFn: async () => {
      const items = await api.get<ProductSummary[]>('/api/v1/wishlist');
      return new Set(items.map((i) => i.id));
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  });
}

export function useToggleWishlist() {
  const qc = useQueryClient();

  const add = useMutation({
    mutationFn: (id: string) => api.post<void>('/api/v1/wishlist', { productId: id }),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ['wishlist-ids'] });
      const prev = qc.getQueryData<Set<string>>(['wishlist-ids']);
      qc.setQueryData<Set<string>>(['wishlist-ids'], (old) => new Set([...(old ?? []), id]));
      return { prev };
    },
    onError: (_e, _id, ctx) => qc.setQueryData(['wishlist-ids'], ctx?.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ['wishlist-ids'] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete<void>(`/api/v1/wishlist/${id}`),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ['wishlist-ids'] });
      const prev = qc.getQueryData<Set<string>>(['wishlist-ids']);
      qc.setQueryData<Set<string>>(['wishlist-ids'], (old) => {
        const next = new Set(old ?? []);
        next.delete(id);
        return next;
      });
      return { prev };
    },
    onError: (_e, _id, ctx) => qc.setQueryData(['wishlist-ids'], ctx?.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ['wishlist-ids'] }),
  });

  return { add, remove };
}

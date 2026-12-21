import { api } from '@/lib/apiClient';
import type { ProductSummary } from '@/types';

export const wishlistService = {
  getWishlist: () => api.get<ProductSummary[]>('/api/v1/wishlist'),
  addToWishlist: (productId: string) => api.post<void>('/api/v1/wishlist', { productId }),
  removeFromWishlist: (productId: string) => api.delete<void>(`/api/v1/wishlist/${productId}`),
};

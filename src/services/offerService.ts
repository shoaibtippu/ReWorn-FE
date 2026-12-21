import { api } from '@/lib/apiClient';

export interface OfferItem {
  id: string;
  productId: string;
  productTitle: string;
  amount: number;
  status: 'Pending' | 'Accepted' | 'Rejected' | 'Withdrawn' | 'CounterOffered';
  createdAt: string;
}

export const offerService = {
  makeOffer: (productId: string, amount: number, message?: string) =>
    api.post<{ offerId: string }>('/api/v1/offers', { productId, amount, message }),

  respond: (offerId: string, action: 'accept' | 'reject' | 'counter', counterAmount?: number) =>
    api.post<void>(`/api/v1/offers/${offerId}/respond`, { action, counterAmount }),

  withdraw: (offerId: string) =>
    api.post<void>(`/api/v1/offers/${offerId}/withdraw`, {}),

  getMyOffers: () => api.get<OfferItem[]>('/api/v1/offers'),

  getOffersForProduct: (productId: string) =>
    api.get<OfferItem[]>(`/api/v1/offers?productId=${productId}`),
};

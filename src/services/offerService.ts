import { api } from '@/lib/apiClient';

export interface OfferItem {
  id: string;
  productId: string;
  productTitle: string;
  buyerId: string;
  buyerDisplayName: string;
  amount: number;
  status: 'Pending' | 'Accepted' | 'Rejected' | 'Withdrawn' | 'Countered';
  message?: string;
  expiresAt?: string;
  parentOfferId?: string;
  createdAt: string;
}

export const offerService = {
  makeOffer: (productId: string, amount: number, message?: string) =>
    api.post<{ offerId: string }>('/api/v1/offers', { productId, amount, message }),

  respond: (offerId: string, action: 'accept' | 'reject' | 'counter', counterAmount?: number, counterMessage?: string) =>
    api.post<void>(`/api/v1/offers/${offerId}/respond`, { action, counterAmount, counterMessage }),

  updateOffer: (offerId: string, amount: number, message?: string) =>
    api.patch<void>(`/api/v1/offers/${offerId}`, { amount, message }),

  withdraw: (offerId: string) =>
    api.post<void>(`/api/v1/offers/${offerId}/withdraw`, {}),

  getMyOffers: () => api.get<OfferItem[]>('/api/v1/offers'),

  getReceivedOffers: () => api.get<OfferItem[]>('/api/v1/offers/received'),

  getOffersForProduct: (productId: string) =>
    api.get<OfferItem[]>(`/api/v1/offers?productId=${productId}`),
};

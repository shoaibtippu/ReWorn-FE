import { api } from '@/lib/apiClient';

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
}

export const brandService = {
  getBrands: () => api.get<Brand[]>('/api/v1/brands'),
};

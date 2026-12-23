import { api } from '@/lib/apiClient';
import type { PagedResult, ProductDetail, ProductSummary } from '@/types';

export interface ProductFilter {
  search?: string;
  categoryId?: string;
  brandIds?: string[];
  condition?: string;
  minPrice?: number;
  maxPrice?: number;
  city?: string;
  isNegotiable?: boolean;
  sortBy?: string;
  sortAscending?: boolean;
  pageNumber?: number;
  pageSize?: number;
}

function toQueryString(filter: ProductFilter): string {
  const params = new URLSearchParams();
  Object.entries(filter).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (Array.isArray(v)) {
      v.forEach((item) => params.append(k, String(item)));
    } else {
      params.set(k, String(v));
    }
  });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const productService = {
  getProducts: async (filter: ProductFilter = {}) => {
    const result = await api.get<PagedResult<ProductSummary>>(`/api/v1/products${toQueryString(filter)}`);
    return {
      ...result,
      items: result.data,
      totalPages: Math.ceil(result.totalCount / (filter.pageSize ?? 20)),
    };
  },

  getProductById: (id: string) => api.get<ProductDetail>(`/api/v1/products/${id}`),

  createProduct: (data: FormData) =>
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/v1/products`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${typeof window !== 'undefined' ? (localStorage.getItem('access_token') ?? '') : ''}`,
      },
      body: data,
    }).then((r) => r.json()),

  deleteProduct: (id: string) => api.delete<void>(`/api/v1/products/${id}`),
};

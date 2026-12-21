'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { productService, type ProductFilter } from '@/services/productService';
import ProductCard from '@/components/shared/ProductCard';
import ProductFilters from '@/components/shared/ProductFilters';

export default function ProductsPage() {
  const [filter, setFilter] = useState<ProductFilter>({ pageNumber: 1, pageSize: 20 });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', filter],
    queryFn: () => productService.getProducts(filter),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex gap-8">
        <aside className="hidden lg:block w-64 shrink-0">
          <ProductFilters value={filter} onChange={setFilter} />
        </aside>

        <main className="flex-1">
          <div className="flex justify-between items-center mb-6">
            <h1 className="font-display text-2xl font-semibold text-charcoal">Browse Listings</h1>
            {data && (
              <span className="text-sm text-charcoal/50">
                {data.totalCount.toLocaleString()} items
              </span>
            )}
          </div>

          {isLoading && (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl h-72 animate-pulse" />
              ))}
            </div>
          )}

          {isError && (
            <p className="text-center text-charcoal/50 py-16">Failed to load products. Please try again.</p>
          )}

          {data && data.items.length === 0 && (
            <p className="text-center text-charcoal/50 py-16">No listings found matching your filters.</p>
          )}

          {data && data.items.length > 0 && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {data.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {data.totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  <button
                    disabled={filter.pageNumber === 1}
                    onClick={() => setFilter((f) => ({ ...f, pageNumber: (f.pageNumber ?? 1) - 1 }))}
                    className="px-4 py-2 rounded-lg border border-charcoal/20 text-sm disabled:opacity-40 hover:bg-charcoal/5"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-2 text-sm text-charcoal/50">
                    {filter.pageNumber} / {data.totalPages}
                  </span>
                  <button
                    disabled={filter.pageNumber === data.totalPages}
                    onClick={() => setFilter((f) => ({ ...f, pageNumber: (f.pageNumber ?? 1) + 1 }))}
                    className="px-4 py-2 rounded-lg border border-charcoal/20 text-sm disabled:opacity-40 hover:bg-charcoal/5"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

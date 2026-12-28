'use client';

import { useQuery } from '@tanstack/react-query';
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, SlidersHorizontal, X, ChevronDown, ArrowUpDown, Check } from 'lucide-react';
import { productService, type ProductFilter } from '@/services/productService';
import { brandService } from '@/services/brandService';
import { api } from '@/lib/apiClient';
import type { Category, Brand } from '@/types';
import ProductCard from '@/components/shared/ProductCard';
import ProductFilters from '@/components/shared/ProductFilters';

// ── Sort options ──────────────────────────────────────────────────────────────
const SORT_OPTIONS = [
  { value: '',            label: 'Newest first',         sortBy: undefined,    sortAscending: false },
  { value: 'price-asc',  label: 'Price: low to high',   sortBy: 'price',      sortAscending: true  },
  { value: 'price-desc', label: 'Price: high to low',   sortBy: 'price',      sortAscending: false },
  { value: 'views',      label: 'Most viewed',          sortBy: 'views',      sortAscending: false },
  { value: 'wishlist',   label: 'Most wishlisted',      sortBy: 'wishlist',   sortAscending: false },
];

// ── Custom sort dropdown ──────────────────────────────────────────────────────
function SortDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = SORT_OPTIONS.find(o => o.value === value) ?? SORT_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border-2 border-charcoal/10 hover:border-charcoal/25 transition-all text-sm font-medium text-charcoal shadow-sm"
      >
        <ArrowUpDown size={13} className="text-charcoal/40 shrink-0" />
        <span>{current.label}</span>
        <ChevronDown
          size={13}
          className={`text-charcoal/40 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-charcoal/8 z-50 overflow-hidden py-1.5"
          >
            {SORT_OPTIONS.map(opt => {
              const active = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => { onChange(opt.value); setOpen(false); }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors ${
                    active
                      ? 'bg-charcoal/5 text-charcoal font-semibold'
                      : 'text-charcoal/60 hover:bg-charcoal/4 hover:text-charcoal'
                  }`}
                >
                  <span>{opt.label}</span>
                  {active && <Check size={13} className="text-forest shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function sortKey(filter: ProductFilter) {
  if (!filter.sortBy) return '';
  if (filter.sortBy === 'price') return filter.sortAscending ? 'price-asc' : 'price-desc';
  return filter.sortBy;
}

// ── Active-chip helpers ───────────────────────────────────────────────────────
const conditionLabel: Record<string, string> = {
  BrandNew: 'Brand New', LikeNew: 'Like New', Excellent: 'Excellent', Good: 'Good', Fair: 'Fair',
};

interface Chip { key: string; label: string }

function buildChips(
  filter: ProductFilter,
  categories: Category[],
  brands: Brand[],
): Chip[] {
  const chips: Chip[] = [];
  if (filter.search) chips.push({ key: 'search', label: `"${filter.search}"` });
  if (filter.categoryId) {
    const flat = flattenCategories(categories);
    const cat = flat.find(c => c.id === filter.categoryId);
    if (cat) chips.push({ key: 'categoryId', label: cat.name });
  }
  if (filter.condition) chips.push({ key: 'condition', label: conditionLabel[filter.condition] ?? filter.condition });
  if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
    const lo = filter.minPrice !== undefined ? `PKR ${filter.minPrice.toLocaleString('en-PK')}` : '';
    const hi = filter.maxPrice !== undefined ? `PKR ${filter.maxPrice.toLocaleString('en-PK')}` : '';
    chips.push({ key: 'price', label: lo && hi ? `${lo} – ${hi}` : lo ? `From ${lo}` : `Up to ${hi}` });
  }
  if (filter.brandIds?.length) {
    const names = filter.brandIds
      .map(id => brands.find(x => x.id === id)?.name)
      .filter(Boolean) as string[];
    const label = names.length <= 2 ? names.join(', ') : `${names.length} brands`;
    chips.push({ key: 'brandIds', label });
  }
  if (filter.city) chips.push({ key: 'city', label: filter.city });
  if (filter.isNegotiable) chips.push({ key: 'isNegotiable', label: 'Negotiable' });
  return chips;
}

function flattenCategories(cats: Category[]): Category[] {
  return cats.flatMap(c => [c, ...(c.subCategories ? flattenCategories(c.subCategories) : [])]);
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function ProductsPage() {
  const [filter, setFilter] = useState<ProductFilter>({ pageNumber: 1, pageSize: 20 });
  const [searchDraft, setSearchDraft] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(
      () => setFilter(f => ({ ...f, search: searchDraft || undefined, pageNumber: 1 })),
      400,
    );
    return () => clearTimeout(t);
  }, [searchDraft]);

  // Shared data
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get<Category[]>('/api/v1/categories'),
    staleTime: Infinity,
  });
  const { data: brands = [] } = useQuery({
    queryKey: ['brands'],
    queryFn: brandService.getBrands,
    staleTime: Infinity,
  });

  // Products — keep previous data visible while re-fetching so there's no skeleton flash on sort/filter change
  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: ['products', filter],
    queryFn: () => productService.getProducts(filter),
    placeholderData: (prev) => prev,
  });

  // Chips
  const chips = buildChips(filter, categories, brands);

  const removeChip = useCallback((key: string) => {
    if (key === 'price') {
      setFilter(f => ({ ...f, minPrice: undefined, maxPrice: undefined, pageNumber: 1 }));
    } else {
      setFilter(f => ({ ...f, [key]: undefined, pageNumber: 1 }));
    }
    if (key === 'search') setSearchDraft('');
  }, []);

  const clearAll = useCallback(() => {
    setFilter({ pageNumber: 1, pageSize: 20 });
    setSearchDraft('');
  }, []);

  // Sort — clear sortAscending when "Newest first" (no sortBy) to avoid sending confusing params to backend
  const currentSort = sortKey(filter);
  function handleSort(val: string) {
    const opt = SORT_OPTIONS.find(o => o.value === val) ?? SORT_OPTIONS[0];
    setFilter(f => ({
      ...f,
      sortBy: opt.sortBy,
      sortAscending: opt.sortBy ? opt.sortAscending : undefined,
      pageNumber: 1,
    }));
  }

  const activeFilterCount = chips.filter(c => c.key !== 'search').length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* ── Search bar ──────────────────────────────────── */}
      <div className="relative mb-6">
        <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/35 pointer-events-none" />
        <input
          type="text"
          placeholder="Search listings — brands, styles, keywords…"
          value={searchDraft}
          onChange={e => setSearchDraft(e.target.value)}
          className="w-full bg-white border-2 border-charcoal/10 rounded-2xl pl-11 pr-10 py-3.5 text-sm text-charcoal placeholder:text-charcoal/30 focus:outline-none focus:border-forest transition-colors shadow-sm"
        />
        {searchDraft && (
          <button
            onClick={() => { setSearchDraft(''); setFilter(f => ({ ...f, search: undefined, pageNumber: 1 })); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-charcoal/30 hover:text-charcoal/60"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* ── Active chips ────────────────────────────────── */}
      <AnimatePresence>
        {chips.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-2 mb-5 overflow-hidden"
          >
            {chips.map(chip => (
              <motion.button
                key={chip.key}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={() => removeChip(chip.key)}
                className="flex items-center gap-1.5 pl-3 pr-2 py-1.5 bg-charcoal text-white rounded-full text-xs font-medium hover:bg-charcoal/80 transition-colors"
              >
                {chip.label}
                <X size={10} className="opacity-70" />
              </motion.button>
            ))}
            {chips.length > 1 && (
              <button
                onClick={clearAll}
                className="px-3 py-1.5 text-xs text-charcoal/50 hover:text-charcoal border border-charcoal/15 rounded-full transition-colors"
              >
                Clear all
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Layout ──────────────────────────────────────── */}
      <div className="flex gap-8">

        {/* Sidebar — desktop */}
        <aside className="hidden lg:block w-64 xl:w-72 shrink-0 self-start sticky top-24">
          <div className="bg-white rounded-2xl shadow-sm p-5">
            <ProductFilters
              value={filter}
              onChange={setFilter}
              categories={categories}
              brands={brands}
            />
          </div>
        </aside>

        {/* Results */}
        <main className="flex-1 min-w-0">
          {/* Results header */}
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              {/* Mobile filter btn */}
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden flex items-center gap-2 px-3.5 py-2 bg-white border-2 border-charcoal/10 rounded-xl text-sm font-medium text-charcoal hover:border-charcoal/30 transition-colors shadow-sm"
              >
                <SlidersHorizontal size={15} />
                Filters
                {activeFilterCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-charcoal text-white text-[10px] font-bold flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <span className="text-sm text-charcoal/50 flex items-center gap-2">
                {isLoading ? 'Loading…' : data ? `${data.totalCount.toLocaleString()} items` : ''}
                {isFetching && !isLoading && (
                  <span className="w-3.5 h-3.5 border-2 border-charcoal/15 border-t-charcoal/50 rounded-full animate-spin inline-block" />
                )}
              </span>
            </div>

            {/* Sort */}
            <SortDropdown value={currentSort} onChange={handleSort} />
          </div>

          {/* Loading skeleton */}
          {isLoading && (
            <div className="grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                  <div className="aspect-square bg-charcoal/5" />
                  <div className="p-4 space-y-2.5">
                    <div className="h-2.5 bg-charcoal/5 rounded-full w-1/3" />
                    <div className="h-3.5 bg-charcoal/5 rounded-full w-full" />
                    <div className="h-3.5 bg-charcoal/5 rounded-full w-4/5" />
                    <div className="h-4 bg-charcoal/5 rounded-full w-2/5 mt-1" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {isError && (
            <div className="text-center py-20 text-charcoal/40">
              <p className="text-4xl mb-3">⚠️</p>
              <p className="font-medium">Failed to load listings</p>
              <p className="text-sm mt-1">Please try again or refresh the page.</p>
            </div>
          )}

          {/* Empty */}
          {!isLoading && data && data.items.length === 0 && (
            <div className="text-center py-20 text-charcoal/40">
              <p className="text-4xl mb-3">🔍</p>
              <p className="font-medium text-charcoal">No listings found</p>
              <p className="text-sm mt-1">Try adjusting your filters or search term.</p>
              {chips.length > 0 && (
                <button
                  onClick={clearAll}
                  className="mt-4 px-5 py-2 bg-charcoal text-white rounded-xl text-sm font-medium hover:bg-charcoal/90 transition-colors"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}

          {/* Grid */}
          {data && data.items.length > 0 && (
            <>
              <div className={`grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-5 transition-opacity duration-200 ${isFetching && !isLoading ? 'opacity-60' : 'opacity-100'}`}>
                {data.items.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>

              {/* Pagination */}
              {data.totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-10">
                  <button
                    disabled={filter.pageNumber === 1}
                    onClick={() => setFilter(f => ({ ...f, pageNumber: (f.pageNumber ?? 1) - 1 }))}
                    className="px-4 py-2 rounded-xl border-2 border-charcoal/10 text-sm font-medium disabled:opacity-30 hover:border-charcoal/30 hover:bg-charcoal/3 transition-all"
                  >
                    ← Previous
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(data.totalPages, 7) }).map((_, i) => {
                      const page = i + 1;
                      const current = filter.pageNumber ?? 1;
                      if (data.totalPages > 7 && i > 4) return null;
                      return (
                        <button
                          key={page}
                          onClick={() => setFilter(f => ({ ...f, pageNumber: page }))}
                          className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${
                            current === page
                              ? 'bg-charcoal text-white'
                              : 'text-charcoal/50 hover:bg-charcoal/5 hover:text-charcoal'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    })}
                    {data.totalPages > 7 && (
                      <>
                        <span className="text-charcoal/30 px-1">…</span>
                        <button
                          onClick={() => setFilter(f => ({ ...f, pageNumber: data.totalPages }))}
                          className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${
                            (filter.pageNumber ?? 1) === data.totalPages
                              ? 'bg-charcoal text-white'
                              : 'text-charcoal/50 hover:bg-charcoal/5'
                          }`}
                        >
                          {data.totalPages}
                        </button>
                      </>
                    )}
                  </div>

                  <button
                    disabled={(filter.pageNumber ?? 1) >= data.totalPages}
                    onClick={() => setFilter(f => ({ ...f, pageNumber: (f.pageNumber ?? 1) + 1 }))}
                    className="px-4 py-2 rounded-xl border-2 border-charcoal/10 text-sm font-medium disabled:opacity-30 hover:border-charcoal/30 hover:bg-charcoal/3 transition-all"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* ── Mobile filter drawer ─────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-charcoal/40 backdrop-blur-sm z-40 lg:hidden"
            />

            {/* Panel */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-ivory rounded-t-3xl max-h-[90dvh] flex flex-col lg:hidden"
            >
              {/* Handle + header */}
              <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-charcoal/8 shrink-0">
                <div className="w-10 h-1 bg-charcoal/15 rounded-full absolute top-3 left-1/2 -translate-x-1/2" />
                <span className="font-semibold text-charcoal mt-1">Filters</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-charcoal/5 hover:bg-charcoal/10 transition-colors"
                >
                  <X size={15} className="text-charcoal" />
                </button>
              </div>

              {/* Scrollable filter content */}
              <div className="overflow-y-auto px-5 py-4 flex-1">
                <ProductFilters
                  value={filter}
                  onChange={setFilter}
                  categories={categories}
                  brands={brands}
                  onApply={() => setMobileOpen(false)}
                />
              </div>

              {/* Footer button */}
              <div className="shrink-0 px-5 py-4 border-t border-charcoal/8 bg-ivory">
                <button
                  onClick={() => setMobileOpen(false)}
                  className="w-full bg-charcoal text-white py-3.5 rounded-2xl font-semibold text-sm hover:bg-charcoal/90 transition-colors"
                >
                  {data ? `Show ${data.totalCount.toLocaleString()} results` : 'Show results'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

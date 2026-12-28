'use client';

import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronRight, Search, X, MapPin, Check } from 'lucide-react';
import type { ProductFilter } from '@/services/productService';
import type { Category, Brand } from '@/types';

// ── Category icon map (fuzzy-matched on name) ─────────────────────────────────
const CATEGORY_ICON_MAP: [string, string][] = [
  ['women',      '👗'],
  ['girl',       '👗'],
  ['dress',      '👗'],
  ['men',        '👔'],
  ['boy',        '👔'],
  ['shirt',      '👕'],
  ['kid',        '🧒'],
  ['child',      '🧒'],
  ['baby',       '👶'],
  ['toddler',    '👶'],
  ['bag',        '👜'],
  ['purse',      '👜'],
  ['handbag',    '👜'],
  ['backpack',   '🎒'],
  ['shoe',       '👟'],
  ['footwear',   '👟'],
  ['sneaker',    '👟'],
  ['heel',       '👠'],
  ['accessori',  '💍'],
  ['jewel',      '💎'],
  ['watch',      '⌚'],
  ['sunglass',   '🕶️'],
  ['hat',        '🧢'],
  ['scarf',      '🧣'],
  ['electronic', '📱'],
  ['gadget',     '💻'],
  ['phone',      '📱'],
  ['laptop',     '💻'],
  ['sport',      '⚽'],
  ['fitness',    '🏋️'],
  ['gym',        '🏋️'],
  ['home',       '🏠'],
  ['decor',      '🪴'],
  ['furniture',  '🛋️'],
  ['kitchen',    '🍳'],
  ['beauty',     '💄'],
  ['skincare',   '🧴'],
  ['makeup',     '💄'],
  ['perfume',    '🌸'],
  ['book',       '📚'],
  ['stationery', '✏️'],
  ['toy',        '🧸'],
  ['game',       '🎮'],
  ['art',        '🎨'],
  ['vintage',    '🕰️'],
  ['traditional','🧕'],
  ['kurta',      '🧕'],
  ['shalwar',    '🧕'],
  ['outwear',    '🧥'],
  ['jacket',     '🧥'],
  ['coat',       '🧥'],
  ['trouser',    '👖'],
  ['pant',       '👖'],
  ['jeans',      '👖'],
];

function getCategoryIcon(name: string): string {
  const lower = name.toLowerCase();
  for (const [keyword, icon] of CATEGORY_ICON_MAP) {
    if (lower.includes(keyword)) return icon;
  }
  return '🏷️';
}

const CONDITIONS = [
  { value: 'BrandNew', label: 'Brand New' },
  { value: 'LikeNew',  label: 'Like New' },
  { value: 'Excellent',label: 'Excellent' },
  { value: 'Good',     label: 'Good' },
  { value: 'Fair',     label: 'Fair' },
];

export const CITIES = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad',
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala',
  'Hyderabad', 'Abbottabad', 'Bahawalpur', 'Sargodha', 'Mardan',
  'Sukkur', 'Larkana', 'Sheikhupura', 'Mingora', 'Dera Ghazi Khan',
];

export const PRICE_PRESETS = [
  { label: 'Under 1k',  min: undefined,  max: 1000  },
  { label: '1k – 5k',   min: 1000,       max: 5000  },
  { label: '5k – 15k',  min: 5000,       max: 15000 },
  { label: '15k – 50k', min: 15000,      max: 50000 },
  { label: 'Over 50k',  min: 50000,      max: undefined },
];

interface Props {
  value: ProductFilter;
  onChange: (f: ProductFilter) => void;
  categories: Category[];
  brands: Brand[];
  onApply?: () => void;
}

// ── Collapsible section ───────────────────────────────────────────────────────
function FilterSection({ title, children, defaultOpen = true, badge }: {
  title: string; children: React.ReactNode; defaultOpen?: boolean; badge?: number;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-charcoal/8 py-4 last:border-0 last:pb-0">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between w-full"
      >
        <span className="flex items-center gap-2 text-[11px] font-bold text-charcoal/40 uppercase tracking-widest">
          {title}
          {badge ? (
            <span className="text-[9px] font-bold bg-charcoal text-white rounded-full w-3.5 h-3.5 flex items-center justify-center">
              {badge}
            </span>
          ) : null}
        </span>
        <ChevronDown size={13} className={`text-charcoal/30 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="mt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Chip button ───────────────────────────────────────────────────────────────
function ChipBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-medium border-2 transition-all whitespace-nowrap ${
        active
          ? 'bg-charcoal text-white border-charcoal'
          : 'bg-transparent text-charcoal/60 border-charcoal/15 hover:border-charcoal/40 hover:text-charcoal'
      }`}
    >
      {children}
    </button>
  );
}

// ── Custom city picker ────────────────────────────────────────────────────────
function CityPicker({ value, onChange }: { value?: string; onChange: (city?: string) => void }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const filtered = CITIES.filter(c => c.toLowerCase().includes(search.toLowerCase()));

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => { setOpen(o => !o); setSearch(''); }}
        className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm transition-all ${
          open ? 'border-forest bg-white' : value ? 'border-charcoal/20 bg-white' : 'border-transparent bg-stone-50 hover:border-charcoal/15'
        }`}
      >
        <MapPin size={13} className={value ? 'text-forest' : 'text-charcoal/30'} />
        <span className={`flex-1 text-left text-sm ${value ? 'text-charcoal font-medium' : 'text-charcoal/35'}`}>
          {value ?? 'All cities'}
        </span>
        {value ? (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onChange(undefined); setOpen(false); }}
            className="text-charcoal/30 hover:text-charcoal/70 transition-colors"
          >
            <X size={13} />
          </button>
        ) : (
          <ChevronDown size={13} className={`text-charcoal/30 transition-transform ${open ? 'rotate-180' : ''}`} />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-xl border border-charcoal/8 z-50 overflow-hidden"
          >
            {/* Search */}
            <div className="p-2.5 border-b border-charcoal/6">
              <div className="relative">
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-charcoal/30 pointer-events-none" />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search city…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full bg-stone-50 rounded-xl pl-7 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-forest/30 transition-all"
                />
              </div>
            </div>

            {/* City list */}
            <div className="max-h-52 overflow-y-auto py-1.5">
              {/* All cities option */}
              <button
                type="button"
                onClick={() => { onChange(undefined); setOpen(false); }}
                className={`w-full flex items-center justify-between px-3.5 py-2 text-sm transition-colors hover:bg-charcoal/4 ${
                  !value ? 'text-charcoal font-semibold' : 'text-charcoal/60'
                }`}
              >
                <span>All cities</span>
                {!value && <Check size={13} className="text-forest" />}
              </button>

              <div className="border-t border-charcoal/5 my-1" />

              {filtered.length > 0 ? filtered.map(city => (
                <button
                  key={city}
                  type="button"
                  onClick={() => { onChange(city); setOpen(false); setSearch(''); }}
                  className={`w-full flex items-center justify-between px-3.5 py-2 text-sm transition-colors hover:bg-charcoal/4 ${
                    value === city ? 'text-charcoal font-semibold' : 'text-charcoal/60'
                  }`}
                >
                  <span>{city}</span>
                  {value === city && <Check size={13} className="text-forest" />}
                </button>
              )) : (
                <p className="text-xs text-charcoal/30 text-center py-4">No city found</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function ProductFilters({ value, onChange, categories, brands, onApply }: Props) {
  const [brandSearch, setBrandSearch] = useState('');

  const update = (patch: Partial<ProductFilter>) =>
    onChange({ ...value, ...patch, pageNumber: 1 });

  const selectedBrands = value.brandIds ?? [];

  function toggleBrand(id: string) {
    const next = selectedBrands.includes(id)
      ? selectedBrands.filter(b => b !== id)
      : [...selectedBrands, id];
    update({ brandIds: next.length ? next : undefined });
  }

  const activeCount = [
    value.categoryId,
    value.condition,
    value.brandIds?.length ? '1' : undefined,
    value.city,
    (value.minPrice !== undefined || value.maxPrice !== undefined) ? '1' : undefined,
    value.isNegotiable ? '1' : undefined,
  ].filter(Boolean).length;

  const filteredBrands = brands.filter(b =>
    b.name.toLowerCase().includes(brandSearch.toLowerCase()),
  );

  function isPricePreset(min?: number, max?: number) {
    return value.minPrice === min && value.maxPrice === max;
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-charcoal">Filters</span>
          {activeCount > 0 && (
            <span className="text-[10px] font-bold bg-charcoal text-white rounded-full w-4 h-4 flex items-center justify-center">
              {activeCount}
            </span>
          )}
        </div>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => { onChange({ pageNumber: 1, pageSize: value.pageSize }); onApply?.(); }}
            className="text-xs text-charcoal/40 hover:text-red-500 transition-colors font-medium"
          >
            Clear all
          </button>
        )}
      </div>

      <div>
        {/* ── Category ──────────────────────────────────── */}
        <FilterSection title="Category">
          <div className="space-y-0.5 max-h-64 overflow-y-auto pr-0.5">
            <button
              type="button"
              onClick={() => update({ categoryId: undefined })}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                !value.categoryId ? 'bg-charcoal text-white' : 'text-charcoal/60 hover:bg-charcoal/5 hover:text-charcoal'
              }`}
            >
              <span className="text-base leading-none">🛍️</span>
              <span>All categories</span>
            </button>
            {categories.map(cat => {
              const isCatSelected = value.categoryId === cat.id;
              const isChildSelected = cat.subCategories?.some(s => s.id === value.categoryId) ?? false;
              const hasChildren = (cat.subCategories?.length ?? 0) > 0;
              const showChildren = hasChildren && (isCatSelected || isChildSelected);

              return (
                <div key={cat.id}>
                  <button
                    type="button"
                    onClick={() => update({ categoryId: cat.id })}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-2 ${
                      isCatSelected ? 'bg-charcoal text-white font-medium'
                      : isChildSelected ? 'text-charcoal font-medium bg-charcoal/5'
                      : 'text-charcoal/60 hover:bg-charcoal/5 hover:text-charcoal'
                    }`}
                  >
                    <span className="text-base leading-none shrink-0">{getCategoryIcon(cat.name)}</span>
                    <span className="flex-1 text-left">{cat.name}</span>
                    {hasChildren && (
                      <ChevronRight
                        size={12}
                        className={`shrink-0 transition-transform duration-200 ${showChildren ? 'rotate-90' : 'opacity-30'}`}
                      />
                    )}
                  </button>
                  <AnimatePresence initial={false}>
                    {showChildren && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }}
                        className="overflow-hidden ml-3 border-l border-charcoal/10 pl-2 mt-0.5 mb-1"
                      >
                        {cat.subCategories!.map(sub => (
                          <button
                            key={sub.id} type="button"
                            onClick={() => update({ categoryId: sub.id })}
                            className={`w-full text-left px-2 py-1 rounded-lg text-xs transition-colors ${
                              value.categoryId === sub.id ? 'bg-charcoal text-white font-medium' : 'text-charcoal/50 hover:bg-charcoal/5 hover:text-charcoal'
                            }`}
                          >
                            {sub.name}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </FilterSection>

        {/* ── Condition ─────────────────────────────────── */}
        <FilterSection title="Condition">
          <div className="flex flex-wrap gap-1.5">
            {CONDITIONS.map(c => (
              <ChipBtn
                key={c.value}
                active={value.condition === c.value}
                onClick={() => update({ condition: value.condition === c.value ? undefined : c.value })}
              >
                {c.label}
              </ChipBtn>
            ))}
          </div>
        </FilterSection>

        {/* ── Price ─────────────────────────────────────── */}
        <FilterSection title="Price Range (PKR)">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {PRICE_PRESETS.map(p => (
                <ChipBtn
                  key={p.label}
                  active={isPricePreset(p.min, p.max)}
                  onClick={() => update({
                    minPrice: isPricePreset(p.min, p.max) ? undefined : p.min,
                    maxPrice: isPricePreset(p.min, p.max) ? undefined : p.max,
                  })}
                >
                  {p.label}
                </ChipBtn>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number" placeholder="Min" min={0} value={value.minPrice ?? ''}
                onChange={e => update({ minPrice: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full bg-stone-50 border-2 border-transparent rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-forest transition-colors"
              />
              <span className="text-charcoal/25 text-xs shrink-0 font-medium">–</span>
              <input
                type="number" placeholder="Max" min={0} value={value.maxPrice ?? ''}
                onChange={e => update({ maxPrice: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full bg-stone-50 border-2 border-transparent rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-forest transition-colors"
              />
            </div>
          </div>
        </FilterSection>

        {/* ── Brand ─────────────────────────────────────── */}
        {brands.length > 0 && (
          <FilterSection title="Brand" badge={selectedBrands.length || undefined}>
            <div className="space-y-2">
              <div className="relative">
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-charcoal/30 pointer-events-none" />
                <input
                  type="text" placeholder="Search brands…" value={brandSearch}
                  onChange={e => setBrandSearch(e.target.value)}
                  className="w-full bg-stone-50 border-2 border-transparent rounded-xl pl-7 pr-7 py-2 text-xs focus:outline-none focus:border-forest transition-colors"
                />
                {brandSearch && (
                  <button type="button" onClick={() => setBrandSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-charcoal/30 hover:text-charcoal/60">
                    <X size={11} />
                  </button>
                )}
              </div>

              <div className="max-h-48 overflow-y-auto space-y-0.5 pr-0.5">
                {filteredBrands.map(b => {
                  const checked = selectedBrands.includes(b.id);
                  return (
                    <label
                      key={b.id}
                      className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg cursor-pointer group transition-colors ${
                        checked ? 'bg-charcoal/4' : 'hover:bg-charcoal/3'
                      }`}
                    >
                      {/* Custom checkbox */}
                      <div
                        className={`w-4 h-4 rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-all ${
                          checked ? 'bg-charcoal border-charcoal' : 'border-charcoal/20 group-hover:border-charcoal/40'
                        }`}
                        onClick={() => toggleBrand(b.id)}
                      >
                        {checked && <Check size={9} className="text-white" strokeWidth={3} />}
                      </div>
                      <input type="checkbox" checked={checked} onChange={() => toggleBrand(b.id)} className="sr-only" />
                      <span className={`text-xs transition-colors ${checked ? 'text-charcoal font-semibold' : 'text-charcoal/55 group-hover:text-charcoal'}`}>
                        {b.name}
                      </span>
                    </label>
                  );
                })}
                {filteredBrands.length === 0 && (
                  <p className="text-xs text-charcoal/30 px-2 py-3 text-center">No brands match</p>
                )}
              </div>

              {selectedBrands.length > 0 && (
                <button
                  type="button"
                  onClick={() => update({ brandIds: undefined })}
                  className="text-xs text-charcoal/40 hover:text-red-500 transition-colors"
                >
                  Clear brand filter
                </button>
              )}
            </div>
          </FilterSection>
        )}

        {/* ── City ──────────────────────────────────────── */}
        <FilterSection title="City">
          <CityPicker value={value.city} onChange={city => update({ city })} />
        </FilterSection>

        {/* ── Other ─────────────────────────────────────── */}
        <FilterSection title="Listing Type" defaultOpen={false}>
          <label className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl cursor-pointer hover:bg-stone-100 transition-colors">
            <input
              type="checkbox"
              checked={value.isNegotiable === true}
              onChange={e => update({ isNegotiable: e.target.checked ? true : undefined })}
              className="w-4 h-4 accent-forest rounded shrink-0"
            />
            <div>
              <p className="text-sm font-medium text-charcoal">Negotiable price</p>
              <p className="text-xs text-charcoal/40 mt-0.5">Seller open to offers</p>
            </div>
          </label>
        </FilterSection>
      </div>
    </div>
  );
}

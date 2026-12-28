'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check, Search, Tag } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Category } from '@/types';

export interface CategorySelection {
  categoryId: string;
  parentName: string;
  groupName?: string;
  categoryName: string;
}

interface Props {
  categories: Category[];
  value: string;
  onChange: (sel: CategorySelection) => void;
  error?: string;
}

// ─── Tree helpers ──────────────────────────────────────────────────────────────

function topLevel(cats: Category[]) {
  return cats.filter(
    (c) => !c.parentCategoryId && c.isActive !== false && (c.subCategories?.length ?? 0) > 0
  );
}

function findInTree(cats: Category[], id: string) {
  for (const parent of cats) {
    if (parent.id === id) return { parent, leaf: parent };
    for (const child of parent.subCategories ?? []) {
      if (child.id === id) return { parent, leaf: child };
      for (const grand of child.subCategories ?? []) {
        if (grand.id === id) return { parent, group: child, leaf: grand };
      }
    }
  }
  return null;
}

interface Row { group?: Category; leaf: Category }

function flattenChildren(parent: Category): Row[] {
  const rows: Row[] = [];
  for (const child of parent.subCategories ?? []) {
    if ((child.subCategories ?? []).length > 0) {
      for (const grand of child.subCategories ?? []) {
        rows.push({ group: child, leaf: grand });
      }
    } else {
      rows.push({ leaf: child });
    }
  }
  return rows;
}

function groupRows(rows: Row[]) {
  const map = new Map<string, { groupName?: string; rows: Row[] }>();
  for (const row of rows) {
    const key = row.group?.id ?? '__none__';
    if (!map.has(key)) map.set(key, { groupName: row.group?.name, rows: [] });
    map.get(key)!.rows.push(row);
  }
  return Array.from(map.values());
}

// ─── Sub-category dropdown ────────────────────────────────────────────────────

function SubCategoryDropdown({ parent, selectedId, onSelect }: {
  parent: Category;
  selectedId: string;
  onSelect: (sel: CategorySelection) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function outside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) { setOpen(false); setSearch(''); }
    }
    document.addEventListener('mousedown', outside);
    return () => document.removeEventListener('mousedown', outside);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => searchRef.current?.focus(), 70);
    else setSearch('');
  }, [open]);

  const allRows = useMemo(() => flattenChildren(parent), [parent]);

  const q = search.toLowerCase().trim();
  const filtered = q
    ? allRows.filter((r) => r.leaf.name.toLowerCase().includes(q) || r.group?.name.toLowerCase().includes(q))
    : allRows;
  const grouped = useMemo(() => groupRows(filtered), [filtered]);

  const selectedRow = allRows.find((r) => r.leaf.id === selectedId);

  function pick(row: Row) {
    onSelect({ categoryId: row.leaf.id, parentName: parent.name, groupName: row.group?.name, categoryName: row.leaf.name });
    setOpen(false);
    setSearch('');
  }

  return (
    <div ref={ref} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`group w-full text-left flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 transition-all duration-150 ${
          open
            ? 'border-forest bg-forest/5'
            : selectedRow
            ? 'border-forest/30 bg-forest/5 hover:border-forest/50'
            : 'border-dashed border-charcoal/20 bg-stone-50 hover:border-charcoal/35 hover:bg-white'
        }`}
      >
        <Tag size={15} className={selectedRow ? 'text-forest shrink-0' : 'text-charcoal/30 shrink-0'} />

        <span className="flex-1 min-w-0">
          {selectedRow ? (
            <span className="flex items-center gap-2 flex-wrap">
              {selectedRow.group && (
                <>
                  <span className="text-xs font-medium text-charcoal/50 bg-charcoal/8 px-2 py-0.5 rounded-md">
                    {selectedRow.group.name}
                  </span>
                  <span className="text-charcoal/25 text-xs">›</span>
                </>
              )}
              <span className="text-sm font-semibold text-charcoal">{selectedRow.leaf.name}</span>
            </span>
          ) : (
            <span className="text-sm text-charcoal/40">Pick a type…</span>
          )}
        </span>

        <ChevronDown
          size={15}
          className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-180 text-forest' : 'text-charcoal/30'}`}
        />
      </button>

      {/* Dropdown panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 500, damping: 36 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-charcoal/8 shadow-[0_8px_32px_rgba(0,0,0,0.12)] z-30 overflow-hidden"
          >
            {/* Search */}
            <div className="p-3">
              <div className="relative flex items-center">
                <Search size={14} className="absolute left-3.5 text-charcoal/30 pointer-events-none" />
                <input
                  ref={searchRef}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search in ${parent.name}…`}
                  className="w-full text-sm bg-stone-100 rounded-xl pl-9 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-forest/25 focus:bg-white transition-all placeholder:text-charcoal/35"
                />
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto overscroll-contain border-t border-charcoal/5">
              {grouped.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-charcoal/40">No results for "{search}"</p>
                </div>
              ) : (
                <div className="py-1.5">
                  {grouped.map(({ groupName, rows }) => (
                    <div key={groupName ?? '__none__'}>
                      {groupName && (
                        <div className="flex items-center gap-3 px-4 pt-3 pb-1.5">
                          <span className="text-[10px] font-bold text-charcoal/35 uppercase tracking-[0.1em]">{groupName}</span>
                          <div className="flex-1 h-px bg-charcoal/6" />
                        </div>
                      )}
                      {rows.map((row) => {
                        const active = selectedId === row.leaf.id;
                        return (
                          <button
                            key={row.leaf.id}
                            type="button"
                            onClick={() => pick(row)}
                            className={`w-full text-left flex items-center justify-between gap-3 py-2.5 text-sm transition-colors ${
                              groupName ? 'pl-7 pr-4' : 'px-4'
                            } ${active ? 'text-forest font-medium bg-forest/6' : 'text-charcoal/70 hover:text-charcoal hover:bg-stone-50'}`}
                          >
                            <span className="truncate">{row.leaf.name}</span>
                            {active && (
                              <span className="shrink-0 w-5 h-5 rounded-full bg-forest flex items-center justify-center">
                                <Check size={11} className="text-white" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main two-level selector ──────────────────────────────────────────────────

export default function CategorySelect({ categories, value, onChange, error }: Props) {
  const roots = useMemo(() => topLevel(categories), [categories]);

  const activeParent = useMemo(() => {
    if (!value) return null;
    return findInTree(categories, value)?.parent ?? null;
  }, [categories, value]);

  const [selectedParent, setSelectedParent] = useState<Category | null>(activeParent);

  useEffect(() => {
    if (activeParent && !selectedParent) setSelectedParent(activeParent);
  }, [activeParent, selectedParent]);

  function pickParent(parent: Category) {
    if (selectedParent?.id === parent.id) return;
    setSelectedParent(parent);
    onChange({ categoryId: '', parentName: parent.name, categoryName: '' });
  }

  return (
    <div className="space-y-3">
      {/* ── Step 1: Who is it for? ── */}
      <div>
        <p className="text-xs font-semibold text-charcoal/40 uppercase tracking-wider mb-2.5">Who is this for?</p>
        <div className="grid grid-cols-3 gap-2">
          {roots.map((parent) => {
            const active = selectedParent?.id === parent.id;
            const emoji = parent.name === 'Men' ? '👔' : parent.name === 'Women' ? '👗' : parent.name === 'Kids' ? '🧸' : '🏷️';
            return (
              <button
                key={parent.id}
                type="button"
                onClick={() => pickParent(parent)}
                className={`relative flex flex-col items-center gap-1.5 py-3.5 rounded-xl border-2 transition-all duration-200 ${
                  active
                    ? 'border-forest bg-forest/8 shadow-sm'
                    : 'border-charcoal/10 bg-stone-50 hover:border-charcoal/25 hover:bg-white'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="cat-parent-bg"
                    className="absolute inset-0 rounded-[10px] bg-forest/5 border-2 border-forest"
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  />
                )}
                <span className="relative text-xl">{emoji}</span>
                <span className={`relative text-xs font-semibold ${active ? 'text-forest' : 'text-charcoal/60'}`}>
                  {parent.name}
                </span>
                {active && (
                  <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-forest flex items-center justify-center">
                    <Check size={9} className="text-white" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Step 2: What type? ── */}
      <AnimatePresence>
        {selectedParent && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            <p className="text-xs font-semibold text-charcoal/40 uppercase tracking-wider mb-2.5">
              What type of item?
            </p>
            <SubCategoryDropdown
              parent={selectedParent}
              selectedId={value}
              onSelect={onChange}
            />
            {error && !value && (
              <p className="mt-1.5 text-xs text-red-500">{error}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

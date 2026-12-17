import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import type { Product, ProductCategory, ProductFormat } from '../types';

const CATEGORY_OPTIONS: ('All' | ProductCategory)[] = [
  'All',
  'Men',
  'Women',
  'Unisex',
  'Combo Packs',
];

const FORMAT_OPTIONS: { id: 'all' | ProductFormat; label: string }[] = [
  { id: 'all', label: 'All Formats' },
  { id: 'decant', label: 'Decants' },
  { id: 'full_bottle', label: 'Full Bottles' },
  { id: 'combo', label: 'Combo Packs' },
];

type SortOption = 'featured' | 'price_asc' | 'price_desc';

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'price_asc', label: 'Price: Low to High' },
  { id: 'price_desc', label: 'Price: High to Low' },
];

function getEffectivePrice(p: Product): number {
  if (p.product_type === 'decant' && p.decant_sizes && p.decant_sizes.length > 0) {
    const first = p.decant_sizes[0];
    return first.offer_price && first.offer_price < first.price ? first.offer_price : first.price;
  }
  return p.offer_price && p.offer_price < p.price ? p.offer_price : p.price;
}

export function ShopPage() {
  const { products, loading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const shouldReduceMotion = useReducedMotion();

  const initialQuery = searchParams.get('q') ?? '';
  const initialCategory = (searchParams.get('category') as 'All' | ProductCategory) || 'All';
  const initialFormat = (searchParams.get('format') as 'all' | ProductFormat) || 'all';
  const initialOffers = searchParams.get('offers') === 'true';
  const initialFeatured = searchParams.get('featured') === 'true';
  const initialInStock = searchParams.get('stock') === 'true';
  const initialSort = (searchParams.get('sort') as SortOption) || 'featured';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>(
    CATEGORY_OPTIONS.includes(initialCategory) ? initialCategory : 'All'
  );
  const [selectedFormat, setSelectedFormat] = useState<'all' | ProductFormat>(
    FORMAT_OPTIONS.some((f) => f.id === initialFormat) ? initialFormat : 'all'
  );
  const [onlyOffers, setOnlyOffers] = useState(initialOffers);
  const [onlyFeatured, setOnlyFeatured] = useState(initialFeatured);
  const [onlyInStock, setOnlyInStock] = useState(initialInStock);
  const [sortBy, setSortBy] = useState<SortOption>(
    SORT_OPTIONS.some((s) => s.id === initialSort) ? initialSort : 'featured'
  );

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q') ?? '';
    const cat = (searchParams.get('category') as 'All' | ProductCategory) || 'All';
    const fmt = (searchParams.get('format') as 'all' | ProductFormat) || 'all';
    const srt = (searchParams.get('sort') as SortOption) || 'featured';
    setSearchQuery(q);
    setSelectedCategory(CATEGORY_OPTIONS.includes(cat) ? cat : 'All');
    setSelectedFormat(FORMAT_OPTIONS.some((f) => f.id === fmt) ? fmt : 'all');
    setOnlyOffers(searchParams.get('offers') === 'true');
    setOnlyFeatured(searchParams.get('featured') === 'true');
    setOnlyInStock(searchParams.get('stock') === 'true');
    setSortBy(SORT_OPTIONS.some((s) => s.id === srt) ? srt : 'featured');
  }, [searchParams]);

  useEffect(() => {
    if (!mobileFilterOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileFilterOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileFilterOpen]);

  const updateUrlParams = (updates: {
    q?: string;
    category?: 'All' | ProductCategory;
    format?: 'all' | ProductFormat;
    offers?: boolean;
    featured?: boolean;
    stock?: boolean;
    sort?: SortOption;
  }) => {
    const next = new URLSearchParams(searchParams);
    const nextQ = updates.q !== undefined ? updates.q : searchQuery;
    const nextCat = updates.category !== undefined ? updates.category : selectedCategory;
    const nextFmt = updates.format !== undefined ? updates.format : selectedFormat;
    const nextOffers = updates.offers !== undefined ? updates.offers : onlyOffers;
    const nextFeat = updates.featured !== undefined ? updates.featured : onlyFeatured;
    const nextStock = updates.stock !== undefined ? updates.stock : onlyInStock;
    const nextSort = updates.sort !== undefined ? updates.sort : sortBy;

    if (nextQ.trim()) next.set('q', nextQ.trim());
    else next.delete('q');

    if (nextCat !== 'All') next.set('category', nextCat);
    else next.delete('category');

    if (nextFmt !== 'all') next.set('format', nextFmt);
    else next.delete('format');

    if (nextOffers) next.set('offers', 'true');
    else next.delete('offers');

    if (nextFeat) next.set('featured', 'true');
    else next.delete('featured');

    if (nextStock) next.set('stock', 'true');
    else next.delete('stock');

    if (nextSort !== 'featured') next.set('sort', nextSort);
    else next.delete('sort');

    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedFormat('all');
    setOnlyOffers(false);
    setOnlyFeatured(false);
    setOnlyInStock(false);
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();

    const matched = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) {
        return false;
      }
      if (selectedFormat !== 'all' && p.product_type !== selectedFormat) {
        return false;
      }
      if (onlyInStock && !p.in_stock) {
        return false;
      }
      if (onlyFeatured && !p.is_featured) {
        return false;
      }
      if (onlyOffers) {
        const hasBaseOffer = Boolean(p.offer_price && p.offer_price < p.price);
        const hasDecantOffer = Boolean(
          p.decant_sizes?.some((s) => s.offer_price && s.offer_price < s.price)
        );
        const hasComboSavings = Boolean(
          p.product_type === 'combo' &&
            p.original_combined_price &&
            p.original_combined_price > (p.offer_price ?? p.price)
        );
        if (!hasBaseOffer && !hasDecantOffer && !hasComboSavings) {
          return false;
        }
      }
      if (needle) {
        const haystack = [
          p.name,
          p.brand,
          p.description,
          p.notes ?? '',
          ...(p.included_items ?? []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(needle)) {
          return false;
        }
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...matched].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    }
    if (sortBy === 'price_desc') {
      return [...matched].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    }
    return matched;
  }, [
    products,
    searchQuery,
    selectedCategory,
    selectedFormat,
    onlyOffers,
    onlyFeatured,
    onlyInStock,
    sortBy,
  ]);

  const decants = filteredProducts.filter((p) => p.product_type === 'decant');
  const fullBottles = filteredProducts.filter((p) => p.product_type === 'full_bottle');
  const combos = filteredProducts.filter((p) => p.product_type === 'combo');

  // Count of secondary filters inside the mobile drawer
  const drawerActiveCount =
    (selectedFormat !== 'all' ? 1 : 0) +
    (onlyOffers ? 1 : 0) +
    (onlyFeatured ? 1 : 0) +
    (onlyInStock ? 1 : 0) +
    (sortBy !== 'featured' ? 1 : 0);

  const hasAnyActiveFilter =
    Boolean(searchQuery.trim()) || selectedCategory !== 'All' || drawerActiveCount > 0;

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="py-7 sm:py-12 px-3.5 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      {/* Page Header */}
      <div className="pb-5 border-b border-[#E5E2DC]">
        <p className="text-xs uppercase tracking-[0.18em] text-[#525252] font-medium">
          AUREVIA Catalogue
        </p>
        <div className="mt-1 flex items-baseline justify-between gap-3">
          <h1 className="font-serif font-semibold text-2xl sm:text-4xl text-[#111111]">
            Shop Fragrances
          </h1>
          <p className="text-xs sm:text-sm text-[#525252] tabular-nums whitespace-nowrap">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
          </p>
        </div>
      </div>

      {/* Mobile-First Search + Filter Bar */}
      <div className="py-4 space-y-3 border-b border-[#E5E2DC]">
        {/* Row 1: Search Input + Mobile Filter Sheet Trigger + Desktop Format/Sort */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#525252] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                updateUrlParams({ q: e.target.value });
              }}
              placeholder="Search perfume or brand..."
              aria-label="Search fragrances by name or brand"
              className="w-full pl-10 pr-9 py-2.5 bg-[#FFFFFF] border border-[#E5E2DC] rounded-full text-sm text-[#111111] placeholder:text-[#737373] focus:outline-none focus:border-[#111111]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  updateUrlParams({ q: '' });
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#737373] hover:text-[#111111]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mobile Filter & Sort Trigger */}
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className={`md:hidden inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              drawerActiveCount > 0
                ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                : 'bg-[#FFFFFF] text-[#111111] border-[#E5E2DC]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filter</span>
            {drawerActiveCount > 0 && (
              <span className="tabular-nums text-[11px] opacity-90">({drawerActiveCount})</span>
            )}
          </button>

          {/* Desktop Sort Dropdown */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <select
              aria-label="Sort fragrances"
              value={sortBy}
              onChange={(e) => {
                const next = e.target.value as SortOption;
                setSortBy(next);
                updateUrlParams({ sort: next });
              }}
              className="px-4 py-2.5 rounded-full bg-[#FFFFFF] border border-[#E5E2DC] text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 2: Primary 1-Tap Category Tabs (Compact & Touch-Friendly) */}
        <div className="flex items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter by category"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar"
          >
            {CATEGORY_OPTIONS.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedCategory(cat);
                    updateUrlParams({ category: cat });
                  }}
                  className={`px-3.5 py-2 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                      : 'bg-[#FFFFFF] text-[#111111]/80 border-[#E5E2DC] hover:border-[#111111]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Desktop Inline Format & Quick Toggles */}
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            {FORMAT_OPTIONS.map((fmt) => {
              const active = selectedFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => {
                    setSelectedFormat(fmt.id);
                    updateUrlParams({ format: fmt.id });
                  }}
                  className={`px-3 py-2 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                      : 'bg-[#FFFFFF] text-[#111111]/75 border-[#E5E2DC] hover:border-[#111111]'
                  }`}
                >
                  {fmt.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                const next = !onlyOffers;
                setOnlyOffers(next);
                updateUrlParams({ offers: next });
              }}
              className={`px-3 py-2 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                onlyOffers
                  ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                  : 'bg-[#FFFFFF] text-[#111111]/75 border-[#E5E2DC] hover:border-[#111111]'
              }`}
            >
              Offers
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !onlyInStock;
                setOnlyInStock(next);
                updateUrlParams({ stock: next });
              }}
              className={`px-3 py-2 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                onlyInStock
                  ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                  : 'bg-[#FFFFFF] text-[#111111]/75 border-[#E5E2DC] hover:border-[#111111]'
              }`}
            >
              In Stock
            </button>
          </div>
        </div>

        {/* Active Secondary Filter Summary (Only appears when filters are active) */}
        {hasAnyActiveFilter && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-xs text-[#525252]">
            {selectedFormat !== 'all' && (
              <button
                type="button"
                onClick={() => {
                  setSelectedFormat('all');
                  updateUrlParams({ format: 'all' });
                }}
                className="inline-flex items-center gap-1 text-[#111111] hover:opacity-70"
              >
                <span>
                  {FORMAT_OPTIONS.find((f) => f.id === selectedFormat)?.label}
                </span>
                <X className="w-3 h-3" />
              </button>
            )}
            {onlyOffers && (
              <button
                type="button"
                onClick={() => {
                  setOnlyOffers(false);
                  updateUrlParams({ offers: false });
                }}
                className="inline-flex items-center gap-1 text-[#111111] hover:opacity-70"
              >
                <span>Special Offers</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {onlyFeatured && (
              <button
                type="button"
                onClick={() => {
                  setOnlyFeatured(false);
                  updateUrlParams({ featured: false });
                }}
                className="inline-flex items-center gap-1 text-[#111111] hover:opacity-70"
              >
                <span>Featured</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {onlyInStock && (
              <button
                type="button"
                onClick={() => {
                  setOnlyInStock(false);
                  updateUrlParams({ stock: false });
                }}
                className="inline-flex items-center gap-1 text-[#111111] hover:opacity-70"
              >
                <span>In Stock Only</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {sortBy !== 'featured' && (
              <button
                type="button"
                onClick={() => {
                  setSortBy('featured');
                  updateUrlParams({ sort: 'featured' });
                }}
                className="inline-flex items-center gap-1 text-[#111111] hover:opacity-70"
              >
                <span>{SORT_OPTIONS.find((s) => s.id === sortBy)?.label}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onClick={resetFilters}
              className="underline underline-offset-4 text-[#111111] font-medium hover:opacity-70 ml-auto"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Product Sections */}
      {loading ? (
        <div className="py-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="h-72 rounded-xl bg-[#F2F0EB] animate-pulse border border-[#E5E2DC]"
            />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="my-12 py-14 px-6 text-center bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl">
          <h2 className="font-display font-semibold text-xl text-[#111111]">
            No fragrances match your selection
          </h2>
          <p className="mt-2 text-sm text-[#525252] max-w-md mx-auto">
            Try clearing one of your filters or searching for another perfume name or house.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 px-6 py-2.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#2B2B2B] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-12 sm:space-y-14">
          {decants.length > 0 && (
            <section aria-labelledby="shop-decants-heading">
              <div className="mb-4 sm:mb-5 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#525252]">
                    5ml / 8ml / 10ml Atomizers
                  </p>
                  <h2
                    id="shop-decants-heading"
                    className="mt-0.5 font-serif font-semibold text-xl sm:text-2xl text-[#111111]"
                  >
                    Perfume Decants
                  </h2>
                </div>
                <span className="text-xs text-[#525252] tabular-nums">
                  {decants.length} {decants.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {decants.map((item, idx) => (
                  <ProductCard key={item.id} product={item} index={idx} />
                ))}
              </div>
            </section>
          )}

          {fullBottles.length > 0 && (
            <section
              aria-labelledby="shop-bottles-heading"
              className={decants.length > 0 ? 'pt-8 border-t border-[#E5E2DC]' : ''}
            >
              <div className="mb-4 sm:mb-5 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#525252]">
                    Original Presentations
                  </p>
                  <h2
                    id="shop-bottles-heading"
                    className="mt-0.5 font-serif font-semibold text-xl sm:text-2xl text-[#111111]"
                  >
                    Full Bottles
                  </h2>
                </div>
                <span className="text-xs text-[#525252] tabular-nums">
                  {fullBottles.length} {fullBottles.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {fullBottles.map((item, idx) => (
                  <ProductCard key={item.id} product={item} index={idx} />
                ))}
              </div>
            </section>
          )}

          {combos.length > 0 && (
            <section
              aria-labelledby="shop-combos-heading"
              className={
                decants.length > 0 || fullBottles.length > 0
                  ? 'pt-8 border-t border-[#E5E2DC]'
                  : ''
              }
            >
              <div className="mb-4 sm:mb-5 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#525252]">
                    Curated Value Sets
                  </p>
                  <h2
                    id="shop-combos-heading"
                    className="mt-0.5 font-serif font-semibold text-xl sm:text-2xl text-[#111111]"
                  >
                    Combo Packs
                  </h2>
                </div>
                <span className="text-xs text-[#525252] tabular-nums">
                  {combos.length} {combos.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {combos.map((item, idx) => (
                  <ProductCard key={item.id} product={item} index={idx} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Mobile Bottom Sheet Filter & Sort Drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end md:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-filter-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileFilterOpen(false)}
              className="fixed inset-0 bg-[#111111]/45 backdrop-blur-[2px]"
            />

            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
              animate={shouldReduceMotion ? { opacity: 1 } : { y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full bg-[#FFFFFF] rounded-t-2xl border-t border-[#E5E2DC] max-h-[85vh] flex flex-col"
            >
              {/* Sheet Header */}
              <div className="px-5 py-4 border-b border-[#E5E2DC] flex items-center justify-between">
                <h2
                  id="mobile-filter-title"
                  className="font-display font-semibold text-lg text-[#111111]"
                >
                  Filter & Sort
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="w-10 h-10 flex items-center justify-center rounded-full text-[#111111] hover:bg-[#F2F0EB]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Sheet Body */}
              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
                {/* Sort By */}
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#525252] mb-2.5 font-medium">
                    Sort By
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {SORT_OPTIONS.map((opt) => {
                      const active = sortBy === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSortBy(opt.id);
                            updateUrlParams({ sort: opt.id });
                          }}
                          className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
                            active
                              ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                              : 'bg-[#FAF9F6] text-[#111111] border-[#E5E2DC]'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {active && <Check className="w-4 h-4" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Format */}
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#525252] mb-2.5 font-medium">
                    Fragrance Format
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {FORMAT_OPTIONS.map((fmt) => {
                      const active = selectedFormat === fmt.id;
                      return (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() => {
                            setSelectedFormat(fmt.id);
                            updateUrlParams({ format: fmt.id });
                          }}
                          className={`px-3.5 py-3 rounded-xl border text-xs font-medium text-center transition-colors ${
                            active
                              ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                              : 'bg-[#FAF9F6] text-[#111111] border-[#E5E2DC]'
                          }`}
                        >
                          {fmt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Category */}
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#525252] mb-2.5 font-medium">
                    Category
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORY_OPTIONS.map((cat) => {
                      const active = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat);
                            updateUrlParams({ category: cat });
                          }}
                          className={`px-3.5 py-3 rounded-xl border text-xs font-medium text-center transition-colors ${
                            active
                              ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                              : 'bg-[#FAF9F6] text-[#111111] border-[#E5E2DC]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Preferences */}
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#525252] mb-2.5 font-medium">
                    Availability & Highlights
                  </p>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = !onlyInStock;
                        setOnlyInStock(next);
                        updateUrlParams({ stock: next });
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
                        onlyInStock
                          ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                          : 'bg-[#FAF9F6] text-[#111111] border-[#E5E2DC]'
                      }`}
                    >
                      <span>In Stock Only</span>
                      {onlyInStock && <Check className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const next = !onlyOffers;
                        setOnlyOffers(next);
                        updateUrlParams({ offers: next });
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
                        onlyOffers
                          ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                          : 'bg-[#FAF9F6] text-[#111111] border-[#E5E2DC]'
                      }`}
                    >
                      <span>Special Offers Only</span>
                      {onlyOffers && <Check className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const next = !onlyFeatured;
                        setOnlyFeatured(next);
                        updateUrlParams({ featured: next });
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
                        onlyFeatured
                          ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                          : 'bg-[#FAF9F6] text-[#111111] border-[#E5E2DC]'
                      }`}
                    >
                      <span>Featured Fragrances</span>
                      {onlyFeatured && <Check className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Sticky Bottom Sheet Footer */}
              <div className="p-4 border-t border-[#E5E2DC] bg-[#FAF9F6] flex items-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-3 rounded-full border border-[#E5E2DC] bg-[#FFFFFF] text-xs font-medium text-[#111111]"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="flex-1 py-3 rounded-full bg-[#111111] text-[#FFFFFF] text-xs uppercase tracking-[0.14em] font-medium tabular-nums"
                >
                  Show {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'Result' : 'Results'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

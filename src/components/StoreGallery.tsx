import React, { useMemo, useState } from 'react';
import { Eye, Heart, RotateCcw, Search, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { MetalFinish, Product, ProductCategory } from '../types/store';
import { filterAndSortProducts, formatCurrency } from '../utils/commerce';
import { InteractivePanel, ScrollReveal } from './MotionEffects';

interface StoreGalleryProps {
  products: Product[];
  initialCategory: ProductCategory | 'All';
  onCategoryChange: (cat: ProductCategory | 'All') => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const CATEGORIES: Array<ProductCategory | 'All'> = [
  'All',
  'Ring Collection',
  'Ear Rings',
  'Diamond',
  'Necklace',
  'Bangles Collection',
];

const METALS: Array<MetalFinish | 'All'> = [
  'All',
  'Platinum',
  '18K Yellow Gold',
  '18K Rose Gold',
];

export function StoreGallery({
  products,
  initialCategory,
  onCategoryChange,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
}: StoreGalleryProps) {
  const [metal, setMetal] = useState<MetalFinish | 'All'>('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [onlyWishlist, setOnlyWishlist] = useState(false);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        category: initialCategory,
        metal,
        search,
        sortBy,
        onlyWishlist,
        wishlistIds,
      }),
    [products, initialCategory, metal, search, sortBy, onlyWishlist, wishlistIds],
  );

  const resetFilters = () => {
    onCategoryChange('All');
    setMetal('All');
    setSearch('');
    setSortBy('featured');
    setOnlyWishlist(false);
  };

  return (
    <section
      aria-label="Store Gallery"
      className="indian-art-ivory-bg min-h-[75vh]"
    >
      {/* Royal Obsidian & 22K Gold Indian Mandala top band */}
      <div className="indian-art-obsidian-soft text-white pt-10 pb-16 border-b border-[#C69749]/35">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 font-serif italic text-[17px] font-semibold text-[#ECD49D]">
              <span aria-hidden="true" className="w-8 h-[1.5px] bg-[#DFBE7B]" />
              <span>Solid Jewellery · Zaveri Treasury</span>
            </div>
            <h1 className="mt-2.5 font-display text-2xl sm:text-4xl font-bold tracking-[0.04em] text-white">
              Fine Jewellery Store Gallery
            </h1>
            <p className="mt-2.5 font-serif text-[18px] text-neutral-200 max-w-xl">
              Explore GIA-certified diamonds, BIS-hallmarked 18K gold, and platinum heirlooms
              crafted for pan-India insured checkout.
            </p>
          </div>
          <p className="font-mono tabular-nums text-xs text-[#ECD49D] whitespace-nowrap">
            Showing {filteredProducts.length} of {products.length} pieces
          </p>
        </div>
      </div>

      {/* Floating Frosted Glass Filter Toolbar */}
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <InteractivePanel className="luxury-glass-panel p-4 sm:p-5">
          {/* Category Segmented Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 pb-4 border-b border-neutral-200/70">
            {CATEGORIES.map((cat) => {
              const active = initialCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCategoryChange(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-full transition-all duration-200 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-black text-white shadow-sm'
                      : 'bg-neutral-100/80 text-neutral-700 hover:bg-[#FCE7DC] hover:text-neutral-950'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search, Metal, Sort, Wishlist Controls */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-5 relative">
              <Search
                className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="gallery-search" className="sr-only">
                Search jewelry pieces
              </label>
              <input
                id="gallery-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by piece name, SKU, or diamond cut..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 transition-colors"
              />
            </div>

            <div className="lg:col-span-3 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-neutral-500 shrink-0" aria-hidden="true" />
              <label htmlFor="gallery-metal" className="sr-only">
                Filter by precious metal
              </label>
              <select
                id="gallery-metal"
                value={metal}
                onChange={(e) => setMetal(e.target.value as MetalFinish | 'All')}
                className="w-full py-2.5 px-3 text-sm bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:border-neutral-900"
              >
                {METALS.map((m) => (
                  <option key={m} value={m}>
                    {m === 'All' ? 'All Precious Metals' : m}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="gallery-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="gallery-sort"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'rating',
                  )
                }
                className="w-full py-2.5 px-3 text-sm bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:border-neutral-900"
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>

            <div className="lg:col-span-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setOnlyWishlist((prev) => !prev)}
                aria-pressed={onlyWishlist}
                className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  onlyWishlist
                    ? 'bg-[#FCE7DC] border-[#C88A65] text-neutral-950'
                    : 'bg-white border-neutral-200 text-neutral-700 hover:border-neutral-400'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${onlyWishlist ? 'fill-[#C88A65] text-[#C88A65]' : ''}`}
                  aria-hidden="true"
                />
                <span>Saved ({wishlistIds.length})</span>
              </button>
            </div>
          </div>
        </InteractivePanel>
      </div>

      {/* Product Grid */}
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12 pb-24">
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center border border-neutral-200 bg-[#FAF7F5]">
            <p className="font-serif text-xl text-neutral-900">
              No pieces match your current selection
            </p>
            <p className="mt-2 text-sm text-neutral-600">
              Adjust your category, metal finish, or search query to view available creations.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-black text-white text-xs font-medium hover:bg-neutral-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset All Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product, idx) => {
              const isSaved = wishlistIds.includes(product.id);
              const imageToneClass =
                product.imageStyle === 'warm-gold'
                  ? 'sepia-[0.26] saturate-[1.25] contrast-[1.02]'
                  : product.imageStyle === 'rose-editorial'
                    ? 'object-right scale-[1.06]'
                    : '';

              return (
                <ScrollReveal key={product.id} delay={(idx % 4) * 70} direction="up">
                  <InteractivePanel
                    tilt
                    maxTilt={2.4}
                    className="group h-full flex flex-col bg-white border border-neutral-200/85 hover:border-[#E5B89E] hover:shadow-[0_26px_55px_-20px_rgba(0,0,0,0.18)]"
                  >
                    <article className="relative z-10 flex flex-col h-full">
                      <div className="p-3.5 pb-0">
                        <div className="relative aspect-square w-full bg-[#F7F7F7] overflow-hidden">
                          <img
                            src={product.image}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.09] ${imageToneClass}`}
                          />

                          <button
                            type="button"
                            onClick={() => onToggleWishlist(product.id)}
                            aria-label={
                              isSaved
                                ? `Remove ${product.name} from wishlist`
                                : `Save ${product.name} to wishlist`
                            }
                            className="absolute top-2.5 right-2.5 z-10 w-9 h-9 rounded-full glass-surface flex items-center justify-center text-neutral-700 hover:text-black hover:scale-110 transition-all duration-200"
                          >
                            <Heart
                              className={`w-4 h-4 ${isSaved ? 'fill-[#C88A65] text-[#C88A65]' : ''}`}
                            />
                          </button>

                          {/* Hover Frosted Glass Quick Action Bar */}
                          <div className="absolute inset-x-2.5 bottom-2.5 z-10 flex items-center gap-2 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0 transition-all duration-250 ease-out">
                            <button
                              type="button"
                              onClick={() => onSelectProduct(product)}
                              aria-label={`Inspect ${product.name}`}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg glass-surface text-neutral-950 text-xs font-semibold hover:bg-white transition-colors whitespace-nowrap"
                            >
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Inspect</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onQuickAdd(product)}
                              disabled={product.stock === 0}
                              aria-label={`Add ${product.name} to bag`}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-black/90 text-white text-xs font-semibold hover:bg-black disabled:opacity-50 transition-colors whitespace-nowrap"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{product.stock === 0 ? 'Sold' : 'Add'}</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Signature Peach-Blush Collection Footer Bar */}
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="specular-sheen mt-3.5 w-full bg-[#FBD6C0] group-hover:bg-[#F7C5A8] text-neutral-950 py-2.5 px-3 text-center text-[12.5px] font-bold tracking-[0.06em] uppercase transition-colors"
                      >
                        {product.bannerLabel}
                      </button>

                      {/* Product Specs & Tabular INR Price */}
                      <div className="p-3.5 flex flex-col flex-1 justify-between gap-2 bg-white">
                        <div>
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="text-left font-serif text-[17px] font-bold text-neutral-950 hover:text-[#6E1D2B] line-clamp-1 transition-colors"
                          >
                            {product.name}
                          </button>
                          <p className="mt-1 text-xs text-neutral-500">
                            {product.metal} · {product.caratWeight} · {product.clarity}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-2">
                          <div className="flex items-baseline gap-2">
                            <span className="font-mono tabular-nums text-[15px] font-semibold text-neutral-950">
                              {formatCurrency(product.price)}
                            </span>
                            {product.compareAtPrice && (
                              <span className="font-mono tabular-nums text-xs text-neutral-400 line-through">
                                {formatCurrency(product.compareAtPrice)}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-medium text-neutral-500">
                            {product.stock > 0 ? `${product.stock} in vault` : 'Reserved'}
                          </span>
                        </div>
                      </div>
                    </article>
                  </InteractivePanel>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

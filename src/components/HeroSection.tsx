import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { HERO_SLIDES } from '../data/seedData';
import { Product, ProductCategory } from '../types/store';
import { formatCurrency } from '../utils/commerce';
import { JharokhaCorner } from './Icons';
import { InteractivePanel, useScrollParallax } from './MotionEffects';

interface HeroSectionProps {
  products: Product[];
  onOpenContact: () => void;
  onExploreCategory: (category?: ProductCategory) => void;
  onSelectProduct: (product: Product) => void;
}

const SLIDE_PRODUCT_IDS: Record<string, string> = {
  'slide-diamonds': 'prod-chrysanthemum-cocktail',
  'slide-solitaire': 'prod-bypass-solitaire',
  'slide-earrings': 'prod-botanical-chandelier',
};

export function HeroSection({
  products,
  onOpenContact,
  onExploreCategory,
  onSelectProduct,
}: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const parallaxRef = useScrollParallax<HTMLDivElement>(0.11, 34);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const currentSlide = HERO_SLIDES[activeIndex];
  const featuredProduct =
    products.find((p) => p.id === SLIDE_PRODUCT_IDS[currentSlide.id]) ?? products[0];

  const handlePrimaryCta = () => {
    if (currentSlide.ctaAction === 'contact') {
      onOpenContact();
    } else {
      onExploreCategory(currentSlide.filterCategory);
    }
  };

  const handleStepSlide = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  return (
    <section
      aria-label="Featured Collection Showcase"
      className="relative indian-art-ivory-bg pt-5 pb-10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Royal Obsidian & 22K Gold Indian Mandala/Jaali top backdrop */}
      <div
        aria-hidden="true"
        className="indian-art-obsidian-bg absolute inset-x-0 top-0 h-[58%] sm:h-[62%] pointer-events-none border-b border-[#C69749]/35"
      />

      <div className="relative z-10 max-w-[1160px] mx-auto px-4 sm:px-6">
        <InteractivePanel className="group/hero bg-white border border-[#DFBE7B]/55 shadow-[0_32px_84px_-22px_rgba(24,14,5,0.28)] hover:shadow-[0_42px_96px_-20px_rgba(24,14,5,0.34)] overflow-hidden">
          {/* Subtle Mughal Jharokha Gold Corner Flourishes */}
          <JharokhaCorner className="hidden sm:block absolute top-3 left-3 w-9 h-9 pointer-events-none z-20" />
          <JharokhaCorner className="hidden sm:block absolute bottom-3 right-3 w-9 h-9 rotate-180 pointer-events-none z-20" />

          <div className="grid grid-cols-1 lg:grid-cols-12 items-center min-h-[468px] lg:min-h-[516px]">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 relative z-10 px-7 sm:px-12 lg:pl-20 lg:pr-6 py-11 lg:py-16">
              <div key={currentSlide.id} className="animate-view-enter">
                <div className="flex items-center gap-3.5 mb-4">
                  <span
                    aria-hidden="true"
                    className="inline-block w-10 h-[1.5px] bg-[#9A6D27]"
                  />
                  <span className="font-serif italic text-[17px] sm:text-[18px] font-semibold tracking-wide text-[#9A6D27]">
                    {currentSlide.eyebrow}
                  </span>
                </div>

                <h1 className="font-display font-bold text-[clamp(1.75rem,3vw,2.65rem)] leading-[1.24] tracking-[0.04em] text-neutral-950 [text-wrap:balance]">
                  {currentSlide.headline}
                </h1>

                <p className="mt-5 font-serif text-[18px] leading-[1.68] text-neutral-700 max-w-[46ch]">
                  {currentSlide.description}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={handlePrimaryCta}
                    className="specular-sheen magnetic-cta inline-flex items-center justify-center px-10 py-3.5 rounded-full bg-[#120F0C] border border-[#C69749]/40 text-white font-serif text-[16px] font-semibold tracking-[0.06em] hover:bg-[#1E1610] whitespace-nowrap shrink-0"
                  >
                    {currentSlide.ctaLabel}
                  </button>

                  <button
                    type="button"
                    onClick={() => onExploreCategory()}
                    className="group inline-flex items-center gap-2 font-serif text-[17px] font-semibold text-neutral-900 hover:text-[#8A6122] transition-colors whitespace-nowrap shrink-0 py-2"
                  >
                    <span>View Gallery</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {/* Subtle Interactive Slide Stepper */}
                <div className="mt-8 hidden sm:inline-flex items-center gap-2.5 text-xs text-neutral-500">
                  <button
                    type="button"
                    onClick={() => handleStepSlide(-1)}
                    aria-label="Previous showcase slide"
                    className="glass-drop w-8 h-8 rounded-full flex items-center justify-center text-neutral-800 hover:text-black"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="font-mono tabular-nums text-[11px] tracking-widest text-neutral-500 px-1">
                    0{activeIndex + 1} / 0{HERO_SLIDES.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepSlide(1)}
                    aria-label="Next showcase slide"
                    className="glass-drop w-8 h-8 rounded-full flex items-center justify-center text-neutral-800 hover:text-black"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Studio Photography Column with scroll parallax & Glass Drop INR Inspector */}
            <div className="lg:col-span-6 relative z-10 flex flex-col items-center justify-center px-6 pb-8 lg:pt-6 lg:pb-7 lg:pr-16 lg:pl-2">
              <div
                ref={parallaxRef}
                className="relative w-full max-w-[490px] aspect-[16/11] flex items-center justify-center will-change-transform"
              >
                <img
                  key={currentSlide.id}
                  src={currentSlide.image}
                  alt={currentSlide.headline}
                  referrerPolicy="no-referrer"
                  className="animate-hero-image w-full h-full object-contain mix-blend-multiply transition-transform duration-500 ease-out hover:scale-[1.055]"
                />
              </div>

              {featuredProduct && (
                <div className="w-full max-w-[490px] flex justify-end mt-1">
                  <button
                    key={`hero-drop-${featuredProduct.id}`}
                    type="button"
                    onClick={() => onSelectProduct(featuredProduct)}
                    aria-label={`Inspect ${featuredProduct.name} priced at ${formatCurrency(featuredProduct.price)}`}
                    className="glass-drop animate-glass-drop group/chip px-4 py-2 rounded-2xl flex items-center gap-3 text-left"
                  >
                    <div>
                      <p className="text-[11px] font-medium text-neutral-600 leading-tight max-w-[185px] truncate">
                        {featuredProduct.name}
                      </p>
                      <p className="mt-0.5 font-mono tabular-nums text-xs sm:text-[13px] font-bold text-neutral-950">
                        {formatCurrency(featuredProduct.price)}
                      </p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center shrink-0 transition-transform duration-200 group-hover/chip:scale-110">
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Minimalist Vertical Slide Controls (desktop) */}
          <div
            role="tablist"
            aria-label="Hero showcase slides"
            className="hidden sm:flex flex-col items-center gap-2.5 absolute right-5 top-1/2 -translate-y-1/2 z-20"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`View slide ${idx + 1}: ${slide.eyebrow}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`w-3 h-3 rounded-full border transition-all duration-200 ${
                    isSelected
                      ? 'border-neutral-900 bg-transparent scale-110 ring-2 ring-[#FBD6C0]/70'
                      : 'border-neutral-300 bg-neutral-200/70 hover:border-neutral-500'
                  }`}
                />
              );
            })}
          </div>

          {/* Mobile Horizontal Slide Controls */}
          <div
            aria-label="Mobile slide selector"
            className="flex sm:hidden items-center justify-center gap-2.5 pb-5"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={`mobile-${slide.id}`}
                  type="button"
                  aria-label={`View slide ${idx + 1}: ${slide.eyebrow}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    isSelected ? 'w-6 bg-black' : 'w-2 bg-neutral-300'
                  }`}
                />
              );
            })}
          </div>
        </InteractivePanel>
      </div>
    </section>
  );
}

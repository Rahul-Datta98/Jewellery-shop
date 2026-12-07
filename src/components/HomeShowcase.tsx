import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Eye,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData';
import { Product, ProductCategory } from '../types/store';
import { formatCurrency } from '../utils/commerce';
import {
  DiamondIcon,
  EarRingsIcon,
  IndianLotusDivider,
  JharokhaCorner,
  NecklaceIcon,
  RingCollectionIcon,
} from './Icons';
import {
  InteractivePanel,
  ScrollReveal,
  useScrollParallax,
} from './MotionEffects';

interface HomeShowcaseProps {
  products: Product[];
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onSelectCategory: (category?: ProductCategory) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onOpenDashboard: () => void;
  onCopyPromo: (code: string) => void;
}

type HomeFilterTab = 'Trending' | ProductCategory;

const HOME_TRENDING_TABS: Array<{ id: HomeFilterTab; label: string }> = [
  { id: 'Trending', label: 'All Trending' },
  { id: 'Ring Collection', label: 'Ring Collection' },
  { id: 'Ear Rings', label: 'Ear Rings' },
  { id: 'Diamond', label: 'Diamond' },
  { id: 'Bangles Collection', label: 'Bangles' },
];

const CATEGORY_CARDS: Array<{
  title: string;
  category: ProductCategory;
  description: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    title: 'Ring Collection',
    category: 'Ring Collection',
    description:
      'Solid jewelry simply surpasses excellence through craftsmanship and exuberance.',
    Icon: RingCollectionIcon,
  },
  {
    title: 'Ear Rings',
    category: 'Ear Rings',
    description:
      'Statement earrings deserve their own moment. It is a way to tell your special one that you care.',
    Icon: EarRingsIcon,
  },
  {
    title: 'Diamond',
    category: 'Diamond',
    description:
      'At Solid Jewelry, we are dedicated to helping our customers find the perfect diamond jewelry.',
    Icon: DiamondIcon,
  },
  {
    title: 'Necklace',
    category: 'Necklace',
    description:
      "It is true that brands aren't built overnight, but if a vision is futuristic and accommodating then success isn't farfetched.",
    Icon: NecklaceIcon,
  },
];

export function HomeShowcase({
  products,
  wishlistIds,
  onToggleWishlist,
  onSelectCategory,
  onSelectProduct,
  onQuickAdd,
  onOpenDashboard,
  onCopyPromo,
}: HomeShowcaseProps) {
  const [activeTab, setActiveTab] = useState<HomeFilterTab>('Trending');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const leftBannerParallax = useScrollParallax<HTMLDivElement>(0.06, 22);
  const rightBannerParallax = useScrollParallax<HTMLDivElement>(-0.06, 22);

  const displayedProducts = useMemo(() => {
    if (activeTab === 'Trending') {
      return products.filter((p) => p.trending).slice(0, 4);
    }
    const matched = products.filter((p) => p.category === activeTab);
    return matched.slice(0, 4);
  }, [products, activeTab]);

  const handlePromoCopy = (code: string) => {
    onCopyPromo(code);
    setCopiedCode(code);
    window.setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 2200);
  };

  return (
    <div className="indian-art-ivory-bg">
      {/* 1. Four-Column Category Feature Strip with Glass-Drop Scroll Reveal & Specular Hover Panels */}
      <section
        aria-label="Signature Collections"
        className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-14 pb-16 sm:py-20"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {CATEGORY_CARDS.map(({ title, category, description, Icon }, idx) => (
            <ScrollReveal key={title} delay={idx * 90} direction="drop">
              <InteractivePanel
                tilt
                maxTilt={3.2}
                className="h-full rounded-2xl bg-white/75 backdrop-blur-md border border-[#DFBE7B]/45 hover:border-[#C69749] hover:bg-white/95 hover:shadow-[0_24px_52px_-20px_rgba(143,90,60,0.34)]"
              >
                <button
                  type="button"
                  aria-label={`Explore ${title}`}
                  onClick={() => onSelectCategory(category)}
                  className="group relative z-10 w-full h-full text-center flex flex-col items-center px-5 py-7 rounded-2xl"
                >
                  <div className="relative flex items-center justify-center w-20 h-20 mb-4">
                    <span
                      aria-hidden="true"
                      className="absolute right-0.5 bottom-0.5 w-14 h-14 rounded-full bg-gradient-to-br from-[#FCE7DC] to-[#F3DFB8]/70 transition-all duration-350 ease-out group-hover:scale-125 group-hover:shadow-[0_12px_28px_-6px_rgba(198,151,73,0.45)]"
                    />
                    <Icon className="relative z-10 w-12 h-12 transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:scale-108" />
                  </div>
                  <h2 className="font-serif text-[22px] font-bold text-neutral-950 tracking-wide transition-colors duration-200 group-hover:text-[#6E1D2B]">
                    {title}
                  </h2>
                  <p className="mt-2 font-serif text-[16px] leading-[1.55] text-neutral-700 max-w-[26ch]">
                    {description}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6122] opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-250">
                    <span>Explore</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </button>
              </InteractivePanel>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 2. Two-Column Editorial Promotional Banners with Opposing Scroll Parallax & Glass Drop Promo Chips */}
      <section
        aria-label="Seasonal Promotions"
        className="max-w-[1160px] mx-auto px-4 sm:px-6 pb-20"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {/* Left Banner: New Gold Ear Rings */}
          <ScrollReveal direction="drop" delay={40}>
            <InteractivePanel
              tilt
              maxTilt={2.2}
              className="group specular-sheen relative overflow-hidden min-h-[268px] sm:min-h-[286px] bg-[#F8E2D4] border border-[#F0CDB7]/80 hover:border-[#C88A65]/75 hover:shadow-[0_30px_64px_-22px_rgba(143,90,60,0.36)] flex items-center"
            >
              <div
                ref={leftBannerParallax}
                className="absolute -inset-6 will-change-transform pointer-events-none"
              >
                <img
                  src={ASSET_IMAGES.bannerGoldEarrings}
                  alt="New Gold Ear Rings editorial showcase"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-right transition-transform duration-700 ease-out group-hover:scale-[1.09]"
                />
              </div>
              {/* Measured blush-glass readability gradient on the left */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#F9DFCF]/96 via-[#F9E3D5]/78 to-transparent transition-opacity duration-300 group-hover:opacity-90"
              />
              {/* Subtle frosted inner rim on hover */}
              <div
                aria-hidden="true"
                className="absolute inset-2.5 border border-white/0 group-hover:border-white/60 transition-colors duration-300 pointer-events-none z-10"
              />
              <JharokhaCorner className="absolute top-2.5 left-2.5 w-7 h-7 pointer-events-none z-10" />
              <div className="relative z-10 p-8 sm:p-10 max-w-[78%]">
                <div className="flex items-center gap-3 font-serif italic text-[17px] font-semibold text-[#6E1D2B]">
                  <span
                    aria-hidden="true"
                    className="w-10 h-[1.5px] bg-[#6E1D2B] transition-transform duration-300 origin-left group-hover:scale-x-125"
                  />
                  <span>Festive Utsav · Save upto 15%</span>
                </div>
                <h2 className="mt-2 font-display text-xl sm:text-[24px] font-bold tracking-[0.03em] text-neutral-950 leading-snug">
                  New Gold Ear Rings
                </h2>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectCategory('Ear Rings')}
                    className="magnetic-cta specular-sheen inline-flex items-center justify-center px-8 py-2.5 rounded-full bg-[#120F0C] border border-[#C69749]/45 text-white font-serif text-[15px] font-semibold tracking-wider hover:bg-[#1E1610] whitespace-nowrap shrink-0"
                  >
                    Shop Now
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePromoCopy('SOLID15')}
                    aria-label="Copy promo code SOLID15"
                    className="glass-drop inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11.5px] font-mono font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {copiedCode === 'SOLID15' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span>Copied SOLID15</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-[#8A6122]" aria-hidden="true" />
                        <span>SOLID15</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </InteractivePanel>
          </ScrollReveal>

          {/* Right Banner: Diamond Ring */}
          <ScrollReveal direction="drop" delay={130}>
            <InteractivePanel
              tilt
              maxTilt={2.2}
              className="group specular-sheen relative overflow-hidden min-h-[268px] sm:min-h-[286px] bg-[#F5D6C3] border border-[#DFBE7B]/80 hover:border-[#C69749] hover:shadow-[0_30px_64px_-22px_rgba(143,90,60,0.36)] flex items-center"
            >
              <div
                ref={rightBannerParallax}
                className="absolute -inset-6 will-change-transform pointer-events-none"
              >
                <img
                  src={ASSET_IMAGES.solitaireRing}
                  alt="Diamond Ring luxury showcase"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center translate-x-16 scale-125 sepia-[0.32] saturate-[1.18] brightness-[0.98] transition-transform duration-700 ease-out group-hover:scale-[1.36]"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#F4D3BF]/96 via-[#F6D9C7]/82 to-[#EFC5AC]/35 transition-opacity duration-300 group-hover:opacity-90"
              />
              <div
                aria-hidden="true"
                className="absolute inset-2.5 border border-[#C69749]/0 group-hover:border-[#C69749]/55 transition-colors duration-300 pointer-events-none z-10"
              />
              <JharokhaCorner className="absolute top-2.5 left-2.5 w-7 h-7 pointer-events-none z-10" />
              <div className="relative z-10 p-8 sm:p-10 max-w-[78%]">
                <div className="flex items-center gap-3 font-serif italic text-[17px] font-semibold text-[#6E1D2B]">
                  <span
                    aria-hidden="true"
                    className="w-10 h-[1.5px] bg-[#6E1D2B] transition-transform duration-300 origin-left group-hover:scale-x-125"
                  />
                  <span>Royal Bridal Edit · Save upto 35%</span>
                </div>
                <h2 className="mt-2 font-display text-xl sm:text-[24px] font-bold tracking-[0.03em] text-neutral-950 leading-snug">
                  Diamond Ring
                </h2>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectCategory('Ring Collection')}
                    className="magnetic-cta specular-sheen inline-flex items-center justify-center px-8 py-2.5 rounded-full bg-[#120F0C] border border-[#C69749]/45 text-white font-serif text-[15px] font-semibold tracking-wider hover:bg-[#1E1610] whitespace-nowrap shrink-0"
                  >
                    Shop Now
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePromoCopy('DIAMOND35')}
                    aria-label="Copy promo code DIAMOND35"
                    className="glass-drop inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11.5px] font-mono font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {copiedCode === 'DIAMOND35' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span>Copied DIAMOND35</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-[#8A6122]" aria-hidden="true" />
                        <span>DIAMOND35</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </InteractivePanel>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Interactive Exclusive Products / Trending Products 4-Column Grid */}
      <section
        aria-label="Exclusive Trending Products"
        className="max-w-[1160px] mx-auto px-4 sm:px-6 pb-24"
      >
        <ScrollReveal direction="drop" className="text-center mb-10">
          <IndianLotusDivider className="mb-3" />
          <p className="font-serif italic text-[17px] font-semibold tracking-wide text-[#8A6122]">
            Exclusive Zaveri Selections
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-[32px] font-bold tracking-[0.04em] text-neutral-950">
            Trending Products
          </h2>

          {/* Interactive Frosted Glass-Drop Collection Switcher */}
          <div className="mt-6 flex justify-center">
            <div
              role="tablist"
              aria-label="Filter homepage trending showcase"
              className="glass-drop inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-full"
            >
              {HOME_TRENDING_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
                      active
                        ? 'bg-black text-white shadow-sm'
                        : 'text-neutral-700 hover:text-black hover:bg-white/70'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        <div
          key={`home-grid-${activeTab}`}
          className="animate-glass-drop grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {displayedProducts.map((product, idx) => {
            const isSaved = wishlistIds.includes(product.id);
            return (
              <ScrollReveal key={product.id} delay={idx * 85} direction="drop">
                <InteractivePanel
                  tilt
                  maxTilt={2.6}
                  className="group h-full flex flex-col bg-white border border-neutral-200/85 hover:border-[#E5B89E] hover:shadow-[0_28px_58px_-20px_rgba(0,0,0,0.2)]"
                >
                  <article className="relative z-10 flex flex-col h-full">
                    {/* Crisp white bordered studio frame matching exact reference */}
                    <div className="p-3.5 pb-0">
                      <div className="relative aspect-square w-full bg-[#F7F7F7] overflow-hidden">
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.1]"
                        />

                        {/* Liquid Glass Drop Wishlist Toggle */}
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(product.id)}
                          aria-label={
                            isSaved
                              ? `Remove ${product.name} from wishlist`
                              : `Save ${product.name} to wishlist`
                          }
                          className={`glass-drop absolute top-2.5 right-2.5 z-10 w-9 h-9 rounded-full flex items-center justify-center ${
                            isSaved
                              ? 'text-[#B56542]'
                              : 'text-neutral-700 opacity-90 hover:opacity-100 hover:text-black'
                          }`}
                        >
                          <Heart
                            className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${
                              isSaved ? 'fill-[#C88A65] text-[#C88A65]' : ''
                            }`}
                          />
                        </button>

                        {/* Liquid Glass Drop Hover Quick-Actions Dock */}
                        <div className="absolute inset-x-2.5 bottom-2.5 z-10 flex items-center gap-2 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0 transition-all duration-300 ease-out">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            aria-label={`Quick view ${product.name}`}
                            className="glass-drop flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-neutral-950 text-xs font-semibold whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Inspect</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onQuickAdd(product)}
                            aria-label={`Add ${product.name} to bag`}
                            className="glass-drop-dark flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-white text-xs font-semibold whitespace-nowrap"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Signature Blush-Peach Collection Footer Bar with silk sheen */}
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="specular-sheen mt-3.5 w-full bg-[#FBD6C0] group-hover:bg-[#F7C5A8] text-neutral-950 py-2.5 px-3 text-center text-[13px] font-bold tracking-[0.06em] uppercase transition-colors duration-200"
                    >
                      {product.bannerLabel}
                    </button>

                    {/* Minimalist Name, Specs & Tabular INR Price Strip */}
                    <div className="px-3.5 py-3 bg-white flex flex-col gap-1 flex-1 justify-between">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left font-serif text-[17px] font-bold text-neutral-950 hover:text-[#6E1D2B] leading-snug transition-colors"
                      >
                        {product.name}
                      </button>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="text-[11.5px] text-neutral-500">
                          {product.metal} · {product.caratWeight}
                        </span>
                        <span className="font-mono tabular-nums text-[13.5px] font-semibold text-neutral-950 shrink-0">
                          {formatCurrency(product.price)}
                        </span>
                      </div>
                    </div>
                  </article>
                </InteractivePanel>
              </ScrollReveal>
            );
          })}
        </div>

        <ScrollReveal direction="drop" delay={120} className="mt-11 flex justify-center">
          <button
            type="button"
            onClick={() =>
              onSelectCategory(activeTab === 'Trending' ? undefined : activeTab)
            }
            className="group magnetic-cta specular-sheen inline-flex items-center gap-2.5 px-9 py-3.5 rounded-full border border-neutral-900 bg-white text-neutral-950 text-sm font-medium hover:bg-black hover:text-white transition-all duration-200 whitespace-nowrap"
          >
            <span>Explore Full Store Gallery</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1.5"
              aria-hidden="true"
            />
          </button>
        </ScrollReveal>
      </section>

      {/* 4. Indian Karigar Craftsmanship Provenance & Executive Workspace Bridge (#about-atelier) */}
      <section
        id="about-atelier"
        aria-label="Atelier Standards and Provenance"
        className="border-t border-[#DFBE7B]/45 bg-[#FAF2E7]/85 backdrop-blur-sm"
      >
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <ScrollReveal direction="left" className="lg:col-span-5">
              <div className="flex items-center gap-3 font-serif italic text-[17px] font-semibold text-[#8A6122]">
                <span aria-hidden="true" className="w-8 h-[1.5px] bg-[#C69749]" />
                <span>Indian Karigar Heritage · Est. Jaipur &amp; Mumbai</span>
              </div>
              <h2 className="mt-3 font-display text-2xl sm:text-[30px] font-bold text-neutral-950 leading-[1.3] [text-wrap:balance]">
                Royal Indian artistry, certified purity, and bespoke salon service.
              </h2>
              <p className="mt-4 font-serif text-[18px] leading-relaxed text-neutral-700">
                Every solitaire, chandelier drop, and pavé bangle is individually graded by the
                Gemological Institute of America, BIS-hallmarked in recycled 950 platinum or 18K
                gold by master karigars, and delivered pan-India via insured armored courier.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onSelectCategory()}
                  className="magnetic-cta specular-sheen px-7 py-3 rounded-full bg-[#120F0C] border border-[#C69749]/40 text-white font-serif text-[16px] font-semibold tracking-wide hover:bg-[#1E1610] whitespace-nowrap"
                >
                  Shop Collection
                </button>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="glass-drop px-7 py-3 rounded-full text-neutral-950 font-serif text-[16px] font-semibold tracking-wide whitespace-nowrap"
                >
                  Open Client Dashboard
                </button>
              </div>
            </ScrollReveal>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {[
                {
                  Icon: ShieldCheck,
                  stat: 'BIS · GIA',
                  title: 'Hallmarked Purity',
                  desc: 'BIS 916/750 hallmark & laser-inscribed GIA dossier for every diamond above 0.50 ct.',
                },
                {
                  Icon: Truck,
                  stat: '₹45,000+',
                  title: 'Insured Pan-India',
                  desc: 'Complimentary armored white-glove delivery across India with signature verification.',
                },
                {
                  Icon: Sparkles,
                  stat: 'Lifetime',
                  title: 'Karigar Servicing',
                  desc: 'Annual ultrasonic polishing, prong inspection, and heirloom resizing included.',
                },
              ].map(({ Icon, stat, title, desc }, idx) => (
                <ScrollReveal key={title} delay={idx * 100} direction="drop">
                  <InteractivePanel
                    tilt
                    maxTilt={3.2}
                    className="glass-drop rounded-2xl h-full p-6"
                  >
                    <div className="relative z-10">
                      <Icon className="w-6 h-6 text-[#8A6122]" aria-hidden="true" />
                      <p className="mt-4 font-mono tabular-nums text-2xl font-semibold text-neutral-950">
                        {stat}
                      </p>
                      <p className="mt-1.5 font-serif text-[19px] font-bold text-neutral-950">
                        {title}
                      </p>
                      <p className="mt-1 font-serif text-[15px] leading-relaxed text-neutral-700">
                        {desc}
                      </p>
                    </div>
                  </InteractivePanel>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

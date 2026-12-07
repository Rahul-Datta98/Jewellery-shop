import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Heart,
  MapPin,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { MetalFinish, Product } from '../types/store';
import { formatCurrency } from '../utils/commerce';
import {
  INDIAN_STATES,
  STORE_ORIGIN,
  buildProductWhatsAppQuote,
  classifyDeliveryZone,
} from '../utils/delivery';

interface ProductDetailModalProps {
  product: Product | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, metal: MetalFinish, size: string) => void;
}

const METAL_OPTIONS: MetalFinish[] = ['Platinum', '18K Yellow Gold', '18K Rose Gold'];

export function ProductDetailModal({
  product,
  isSaved,
  onClose,
  onToggleWishlist,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedMetal, setSelectedMetal] = useState<MetalFinish>('Platinum');
  const [selectedSize, setSelectedSize] = useState<string>('6');
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Delivery estimator + WhatsApp quote state
  const [deliveryState, setDeliveryState] = useState<string>('Maharashtra');
  const [deliveryCity, setDeliveryCity] = useState<string>('Mumbai');
  const [deliveryPin, setDeliveryPin] = useState<string>('400026');
  const [showQuotePanel, setShowQuotePanel] = useState(false);
  const [quoteCopied, setQuoteCopied] = useState(false);
  const [clientNote, setClientNote] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedMetal(product.metal);
      setSelectedSize(product.sizes[0] ?? 'One Size');
      setAddedFeedback(false);
      setShowQuotePanel(false);
      setQuoteCopied(false);
      setClientNote('');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  const deliveryEstimate = useMemo(() => {
    if (!product) return null;
    return classifyDeliveryZone(deliveryCity, deliveryState, deliveryPin, product.price);
  }, [product, deliveryCity, deliveryState, deliveryPin]);

  const whatsappQuote = useMemo(() => {
    if (!product) return null;
    return buildProductWhatsAppQuote({
      product,
      selectedMetal,
      selectedSize,
      destinationCity: deliveryCity,
      destinationState: deliveryState,
      postalCode: deliveryPin,
      customerNote: clientNote,
    });
  }, [product, selectedMetal, selectedSize, deliveryCity, deliveryState, deliveryPin, clientNote]);

  if (!product || !deliveryEstimate || !whatsappQuote) return null;

  const handleStateChange = (newState: string) => {
    setDeliveryState(newState);
    const rule = INDIAN_STATES.find((r) => r.state === newState);
    if (rule && rule.majorCities[0]) {
      setDeliveryCity(rule.majorCities[0]);
      setDeliveryPin(newState === 'Maharashtra' ? '400026' : '');
    }
  };

  const handleAdd = () => {
    onAddToCart(product, selectedMetal, selectedSize);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleCopyQuote = () => {
    try {
      const p = navigator.clipboard?.writeText(whatsappQuote.message);
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } catch {
      // Clipboard may be restricted in iframe contexts
    }
    setQuoteCopied(true);
    window.setTimeout(() => setQuoteCopied(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      className="backdrop-fade-enter fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="modal-panel-enter relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white/95 backdrop-blur-2xl border border-white/60 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.4)] grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 border border-neutral-200 flex items-center justify-center text-neutral-700 hover:bg-black hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Studio Photography */}
        <div className="md:col-span-5 bg-[#F7F7F7] flex flex-col justify-start gap-5 p-6 sm:p-8">
          <div className="aspect-square w-full flex items-center justify-center overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-contain ${
                product.imageStyle === 'warm-gold'
                  ? 'sepia-[0.26] saturate-[1.25]'
                  : ''
              }`}
            />
          </div>

          {/* Transparent INR Pricing Summary Card */}
          <div className="mt-4 pt-4 border-t border-neutral-200/80 space-y-2 text-xs">
            <div className="flex items-center justify-between text-neutral-600">
              <span className="font-mono">{product.sku}</span>
              <span>{product.certification}</span>
            </div>
            <div className="p-3 bg-white border border-neutral-200/80 space-y-1">
              <div className="flex justify-between text-neutral-600">
                <span>Piece Price</span>
                <span className="font-mono tabular-nums text-neutral-900">
                  {formatCurrency(whatsappQuote.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Jewelry GST (3%)</span>
                <span className="font-mono tabular-nums text-neutral-900">
                  {formatCurrency(whatsappQuote.tax)}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Insured Delivery</span>
                <span className="font-mono tabular-nums text-emerald-700 font-medium">
                  {whatsappQuote.shipping === 0
                    ? 'Complimentary'
                    : formatCurrency(whatsappQuote.shipping)}
                </span>
              </div>
              <div className="pt-1.5 border-t border-neutral-200 flex justify-between font-semibold text-neutral-950">
                <span>All-Inclusive Estimate</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(whatsappQuote.total)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Contiguous Purchase & WhatsApp Quote Module */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#9A5E3B]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-neutral-700">
                <Star className="w-3.5 h-3.5 fill-[#C88A65] text-[#C88A65]" aria-hidden="true" />
                {product.rating.toFixed(1)} ({product.reviewsCount} reviews)
              </span>
            </div>

            <h2
              id="pdp-modal-title"
              className="mt-2 font-serif text-2xl sm:text-[26px] font-medium text-neutral-950 leading-snug"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-3 flex-wrap">
              <span className="font-mono tabular-nums text-2xl font-semibold text-neutral-950">
                {formatCurrency(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="font-mono tabular-nums text-sm text-neutral-400 line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
              <span className="text-xs text-neutral-500">
                + 3% GST · {product.stock > 0 ? `In Vault (${product.stock})` : 'Out of Stock'}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              {product.description}
            </p>

            {/* Gemological Specification Strip */}
            <dl className="mt-4 grid grid-cols-3 gap-3 py-3 border-y border-neutral-200/80 text-xs">
              <div>
                <dt className="text-neutral-500">Carat</dt>
                <dd className="mt-0.5 font-mono font-medium text-neutral-950">
                  {product.caratWeight}
                </dd>
              </div>
              <div>
                <dt className="text-neutral-500">Clarity</dt>
                <dd className="mt-0.5 font-mono font-medium text-neutral-950">
                  {product.clarity}
                </dd>
              </div>
              <div>
                <dt className="text-neutral-500">Color Grade</dt>
                <dd className="mt-0.5 font-mono font-medium text-neutral-950">
                  {product.colorGrade} Color
                </dd>
              </div>
            </dl>

            {/* Metal Finish & Size Selection */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-xs font-semibold text-neutral-800 mb-2">
                  Precious Metal
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {METAL_OPTIONS.map((metalOpt) => (
                    <button
                      key={metalOpt}
                      type="button"
                      onClick={() => setSelectedMetal(metalOpt)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                        selectedMetal === metalOpt
                          ? 'border-black bg-black text-white'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                      }`}
                    >
                      {metalOpt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-neutral-800 mb-2">
                  Atelier Size
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[40px] px-2.5 py-1.5 text-xs font-mono font-medium rounded-lg border transition-colors whitespace-nowrap ${
                        selectedSize === size
                          ? 'border-black bg-[#FCE7DC] text-neutral-950'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Compact Current City vs Other State Delivery Checker */}
            <div className="mt-4 p-3.5 bg-[#FAF6F0] border border-[#DFBE7B]/40 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-neutral-900">
                  <Truck className="w-3.5 h-3.5 text-[#9A5E3B]" aria-hidden="true" />
                  Check City &amp; State Delivery
                </span>
                <span
                  data-testid="pdp-delivery-zone"
                  className={`font-semibold text-[11px] ${
                    deliveryEstimate.zone === 'current_city'
                      ? 'text-emerald-800'
                      : 'text-[#8F5922]'
                  }`}
                >
                  {deliveryEstimate.badgeText}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label htmlFor="pdp-state" className="sr-only">
                    Select Indian State
                  </label>
                  <select
                    id="pdp-state"
                    value={deliveryState}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-neutral-300 rounded-md focus:border-black"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st.state} value={st.state}>
                        {st.state}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="pdp-city" className="sr-only">
                    Delivery City
                  </label>
                  <input
                    id="pdp-city"
                    type="text"
                    value={deliveryCity}
                    onChange={(e) => setDeliveryCity(e.target.value)}
                    placeholder="City (e.g. Mumbai)"
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-neutral-300 rounded-md focus:border-black"
                  />
                </div>
                <div>
                  <label htmlFor="pdp-pin" className="sr-only">
                    6-digit PIN code
                  </label>
                  <input
                    id="pdp-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={deliveryPin}
                    onChange={(e) => setDeliveryPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="PIN (400026)"
                    className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-neutral-300 rounded-md focus:border-black"
                  />
                </div>
              </div>

              <p className="flex items-start gap-1.5 text-[11px] text-neutral-700 leading-relaxed">
                <MapPin className="w-3.5 h-3.5 text-[#9A5E3B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-neutral-950">{deliveryEstimate.zoneLabel}</strong> ·{' '}
                  {deliveryEstimate.etaWindow} via {deliveryEstimate.carrier}.
                </span>
              </p>
            </div>

            {/* Inline Direct WhatsApp Quotation Panel */}
            {showQuotePanel && (
              <div
                data-testid="pdp-whatsapp-quote-panel"
                className="mt-4 p-4 bg-[#F3FBF6] border border-emerald-700/25 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                      Direct WhatsApp Quotation Preview
                    </p>
                    <p className="text-[11px] text-emerald-800/80">
                      Salon Desk: {STORE_ORIGIN.whatsappDisplay} · Transparent INR Estimate
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyQuote}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold bg-white border border-emerald-700/30 text-emerald-900 rounded-md hover:bg-emerald-900 hover:text-white transition-colors"
                  >
                    {quoteCopied ? (
                      <>
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        <span>Copy Quote</span>
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <label htmlFor="pdp-wa-note" className="block text-[11px] font-medium text-emerald-950 mb-1">
                    Optional Customisation / Bridal Date Note
                  </label>
                  <input
                    id="pdp-wa-note"
                    type="text"
                    value={clientNote}
                    onChange={(e) => setClientNote(e.target.value)}
                    placeholder="e.g., Need engraving or video viewing before dispatch"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-emerald-700/25 rounded-md focus:border-emerald-800"
                  />
                </div>

                <pre className="p-3 bg-white border border-emerald-700/15 text-[11px] font-mono text-neutral-800 whitespace-pre-wrap leading-relaxed max-h-36 overflow-y-auto">
                  {whatsappQuote.message}
                </pre>

                <a
                  href={whatsappQuote.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="pdp-whatsapp-send-link"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Send Quotation on WhatsApp ({formatCurrency(whatsappQuote.total)})</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-neutral-200/80 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleAdd}
                disabled={product.stock === 0}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-neutral-800 disabled:opacity-50 transition-all duration-200"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4 text-[#FBD6C0]" aria-hidden="true" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>Add to Bag · {formatCurrency(product.price)}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isSaved ? 'Remove from saved pieces' : 'Save piece to wishlist'}
                className="w-11 h-11 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-800 hover:border-black transition-colors shrink-0"
              >
                <Heart
                  className={`w-4 h-4 ${isSaved ? 'fill-[#C88A65] text-[#C88A65]' : ''}`}
                />
              </button>
            </div>

            <button
              type="button"
              data-testid="pdp-whatsapp-quote-btn"
              onClick={() => setShowQuotePanel((prev) => !prev)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full border border-emerald-700/40 bg-[#F3FBF6] text-emerald-950 text-xs font-semibold hover:bg-[#15803D] hover:text-white hover:border-[#15803D] transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>
                {showQuotePanel
                  ? 'Hide WhatsApp Quotation Preview'
                  : `Get Direct WhatsApp Quotation · ${formatCurrency(whatsappQuote.total)} incl. GST`}
              </span>
            </button>

            <p className="flex items-center justify-center gap-2 text-xs text-neutral-500">
              <ShieldCheck className="w-3.5 h-3.5 text-[#9A5E3B]" aria-hidden="true" />
              <span>BIS Hallmarked · GIA Certified · Same-City Mumbai &amp; Pan-India Delivery</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

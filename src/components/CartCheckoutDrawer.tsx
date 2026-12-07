import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Lock,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { CartItem, Order, PaymentGateway } from '../types/store';
import {
  calculateCartTotals,
  formatCurrency,
  GATEWAY_LABELS,
  validateCheckoutForm,
  validatePromoCode,
} from '../utils/commerce';
import {
  INDIAN_STATES,
  STORE_ORIGIN,
  buildCartWhatsAppQuote,
  buildOrderTrackingDetails,
  buildOrderTrackingWhatsAppUrl,
  classifyDeliveryZone,
} from '../utils/delivery';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (lineId: string, delta: number) => void;
  onRemoveItem: (lineId: string) => void;
  onCompleteOrder: (payload: {
    customerName: string;
    customerEmail: string;
    shippingAddress: string;
    city: string;
    state: string;
    postalCode: string;
    gateway: PaymentGateway;
    promoCode?: string;
    totals: ReturnType<typeof calculateCartTotals>;
  }) => Order;
  onTrackOrder: (orderId: string) => void;
  onViewInDashboard: () => void;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

export function CartCheckoutDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCompleteOrder,
  onTrackOrder,
  onViewInDashboard,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string>('');
  const [promoError, setPromoError] = useState<string>('');
  const [promoLabel, setPromoLabel] = useState<string>('');
  const [showBagQuote, setShowBagQuote] = useState(false);
  const [bagQuoteCopied, setBagQuoteCopied] = useState(false);

  // Checkout state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [stateName, setStateName] = useState('Maharashtra');
  const [city, setCity] = useState('Mumbai');
  const [postalCode, setPostalCode] = useState('400026');
  const [gateway, setGateway] = useState<PaymentGateway>('razorpay_pending');
  const [wireReference, setWireReference] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const totals = useMemo(
    () => calculateCartTotals(items, appliedPromo || undefined),
    [items, appliedPromo],
  );

  const liveDeliveryEstimate = useMemo(
    () =>
      classifyDeliveryZone(
        city,
        stateName,
        postalCode,
        totals.subtotal - totals.discount,
      ),
    [city, stateName, postalCode, totals.subtotal, totals.discount],
  );

  const bagWhatsAppQuote = useMemo(
    () =>
      buildCartWhatsAppQuote({
        items,
        totals,
        promoCode: appliedPromo || undefined,
        destinationCity: city,
        destinationState: stateName,
        postalCode,
        customerName: fullName,
      }),
    [items, totals, appliedPromo, city, stateName, postalCode, fullName],
  );

  const confirmedTracking = useMemo(
    () => (confirmedOrder ? buildOrderTrackingDetails(confirmedOrder) : null),
    [confirmedOrder],
  );

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (step === 'confirmed') {
          setStep('bag');
          setConfirmedOrder(null);
          setAppliedPromo('');
          setPromoInput('');
          setPromoLabel('');
        }
        setShowBagQuote(false);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, step, onClose]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
      setAppliedPromo('');
      setPromoInput('');
      setPromoLabel('');
    }
    setShowBagQuote(false);
    onClose();
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validatePromoCode(promoInput, items);
    if (!res.valid) {
      setPromoError(res.error ?? 'Invalid promo code.');
      setAppliedPromo('');
      setPromoLabel('');
      return;
    }
    setPromoError('');
    setAppliedPromo(res.code);
    setPromoLabel(res.label);
  };

  const handleCopyBagQuote = () => {
    try {
      const p = navigator.clipboard?.writeText(bagWhatsAppQuote.message);
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
    setBagQuoteCopied(true);
    window.setTimeout(() => setBagQuoteCopied(false), 1800);
  };

  const handleStateChange = (newState: string) => {
    setStateName(newState);
    const rule = INDIAN_STATES.find((r) => r.state === newState);
    if (rule && rule.majorCities[0]) {
      setCity(rule.majorCities[0]);
      if (newState === 'Maharashtra') {
        setPostalCode('400026');
      } else if (newState === 'Delhi NCR') {
        setPostalCode('110003');
      } else if (newState === 'Karnataka') {
        setPostalCode('560001');
      } else if (newState === 'Rajasthan') {
        setPostalCode('302003');
      } else {
        setPostalCode('');
      }
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm({
      fullName,
      email,
      address,
      city,
      state: stateName,
      postalCode,
      gateway,
      wireReference,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsProcessing(true);

    window.setTimeout(() => {
      const created = onCompleteOrder({
        customerName: fullName.trim(),
        customerEmail: email.trim(),
        shippingAddress: `${address.trim()}, ${city.trim()}, ${stateName} ${postalCode.trim()}`,
        city: city.trim(),
        state: stateName,
        postalCode: postalCode.trim(),
        gateway,
        promoCode: appliedPromo || undefined,
        totals,
      });
      setConfirmedOrder(created);
      setIsProcessing(false);
      setStep('confirmed');
    }, 450);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag, WhatsApp Quotation, and Checkout"
      className="backdrop-fade-enter fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-md"
      onClick={handleClose}
    >
      <div
        className="drawer-panel-enter w-full max-w-lg h-full bg-white/95 backdrop-blur-2xl shadow-[0_0_80px_rgba(0,0,0,0.28)] border-l border-white/60 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-neutral-200/80 flex items-center justify-between gap-4 bg-white">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to shopping bag"
                className="w-8 h-8 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-700 hover:border-black"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <h2 className="font-serif text-xl font-medium text-neutral-950">
                {step === 'bag'
                  ? 'Your Shopping Bag'
                  : step === 'checkout'
                    ? 'Checkout & Payment Setup'
                    : 'Order Reserved & Trackable'}
              </h2>
              <p className="text-xs text-neutral-500">
                {step === 'bag'
                  ? `${items.reduce((s, i) => s + i.quantity, 0)} piece(s) · Transparent INR pricing`
                  : step === 'checkout'
                    ? 'Same-City Mumbai & Pan-India insured dispatch'
                    : 'Live city & interstate tracking active'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-700 hover:bg-black hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step 1: Shopping Bag + Direct WhatsApp Quotation */}
        {step === 'bag' && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <p className="font-serif text-xl text-neutral-900">Your bag is empty</p>
                  <p className="mt-2 text-sm text-neutral-500 max-w-xs">
                    Explore our BIS-hallmarked rings, earrings, and pavé bangles to view INR prices or request a direct WhatsApp quotation.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-6 px-7 py-3 rounded-full bg-black text-white text-xs font-medium hover:bg-neutral-800 transition-colors"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : (
                <>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-4 p-3.5 border border-neutral-200/80 bg-white"
                    >
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 object-cover bg-[#F7F7F7] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-neutral-950 truncate">
                            {item.product.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={`Remove ${item.product.name} from bag`}
                            className="text-neutral-400 hover:text-red-600 transition-colors p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="mt-0.5 text-xs text-neutral-500">
                          {item.selectedMetal} · Size {item.selectedSize}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-neutral-200 rounded-md">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.id, -1)}
                              aria-label={`Decrease quantity for ${item.product.name}`}
                              className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:bg-neutral-100"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center font-mono tabular-nums text-xs font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.id, 1)}
                              aria-label={`Increase quantity for ${item.product.name}`}
                              className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:bg-neutral-100"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="font-mono tabular-nums text-sm font-semibold text-neutral-950">
                            {formatCurrency(item.product.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Promo Code Section */}
                  <form onSubmit={handleApplyPromo} className="pt-2">
                    <label
                      htmlFor="promo-code-input"
                      className="block text-xs font-semibold text-neutral-700 mb-1.5"
                    >
                      Atelier Promo Code (try SOLID15 or DIAMOND35)
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag
                          className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          id="promo-code-input"
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder="SOLID15"
                          className="w-full pl-9 pr-3 py-2 text-sm border border-neutral-200 rounded-lg uppercase focus:border-neutral-900"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold rounded-lg border border-neutral-900 text-neutral-950 hover:bg-black hover:text-white transition-colors whitespace-nowrap"
                      >
                        Apply
                      </button>
                    </div>
                    {promoError && (
                      <p role="alert" className="mt-1.5 text-xs text-red-600">
                        {promoError}
                      </p>
                    )}
                    {promoLabel && !promoError && (
                      <p className="mt-1.5 text-xs text-emerald-700 font-medium">
                        Applied {appliedPromo} — {promoLabel}
                      </p>
                    )}
                  </form>

                  {/* Collapsible Bag WhatsApp Quotation Preview */}
                  {showBagQuote && (
                    <div
                      data-testid="bag-whatsapp-quote-panel"
                      className="p-4 bg-[#F3FBF6] border border-emerald-700/25 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                            Bag WhatsApp Quotation
                          </p>
                          <p className="text-[11px] text-emerald-800/80">
                            WhatsApp Desk: {STORE_ORIGIN.whatsappDisplay}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyBagQuote}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-white border border-emerald-700/30 text-emerald-900 rounded-md hover:bg-emerald-900 hover:text-white transition-colors"
                        >
                          {bagQuoteCopied ? (
                            <>
                              <Check className="w-3 h-3" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      <pre className="p-2.5 bg-white border border-emerald-700/15 text-[11px] font-mono text-neutral-800 whitespace-pre-wrap leading-relaxed max-h-36 overflow-y-auto">
                        {bagWhatsAppQuote.message}
                      </pre>

                      <a
                        href={bagWhatsAppQuote.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="bag-whatsapp-send-link"
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Open in WhatsApp ({formatCurrency(totals.total)})</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </>
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-neutral-200 bg-[#FAF7F5] space-y-2.5">
                <div className="flex justify-between text-sm text-neutral-600">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums text-neutral-900">
                    {formatCurrency(totals.subtotal)}
                  </span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-sm text-emerald-700">
                    <span>Privilege Discount ({appliedPromo})</span>
                    <span className="font-mono tabular-nums">
                      -{formatCurrency(totals.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-neutral-600">
                  <span>Insured Armored Shipping</span>
                  <span className="font-mono tabular-nums text-neutral-900">
                    {totals.shipping === 0 ? 'Complimentary' : formatCurrency(totals.shipping)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-neutral-600">
                  <span>Jewelry GST (3%)</span>
                  <span className="font-mono tabular-nums text-neutral-900">
                    {formatCurrency(totals.tax)}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-neutral-300/70 flex justify-between items-baseline">
                  <span className="text-sm font-semibold text-neutral-950">Total Due</span>
                  <span
                    data-testid="cart-grand-total"
                    className="font-mono tabular-nums text-xl font-bold text-neutral-950"
                  >
                    {formatCurrency(totals.total)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="specular-sheen magnetic-cta mt-1 w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-black text-white text-sm font-medium hover:bg-neutral-900"
                >
                  <Lock className="w-4 h-4 text-[#FBD6C0]" aria-hidden="true" />
                  <span>Proceed to Checkout</span>
                </button>
                <button
                  type="button"
                  data-testid="bag-whatsapp-toggle-btn"
                  onClick={() => setShowBagQuote((prev) => !prev)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full border border-emerald-700/40 bg-[#F3FBF6] text-emerald-950 text-xs font-semibold hover:bg-[#15803D] hover:text-white transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {showBagQuote ? 'Hide WhatsApp Quotation' : 'Get Direct WhatsApp Quotation'}
                  </span>
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Delivery Zone + Razorpay (Not Connected) / WhatsApp Checkout */}
        {step === 'checkout' && (
          <form
            onSubmit={handleCheckoutSubmit}
            noValidate
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Recipient & Insured Delivery */}
              <fieldset className="space-y-3">
                <legend className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  1. Insured Delivery (Current City &amp; Other States)
                </legend>
                <div>
                  <label htmlFor="chk-name" className="block text-xs font-medium text-neutral-700 mb-1">
                    Recipient Full Name
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ananya Kapoor"
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-black"
                  />
                  {errors.fullName && (
                    <p role="alert" className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="chk-email" className="block text-xs font-medium text-neutral-700 mb-1">
                    Email Address (Receipt &amp; GIA Certificate)
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ananya@ateliermail.in"
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-black"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-xs text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="chk-address" className="block text-xs font-medium text-neutral-700 mb-1">
                    Street Address
                  </label>
                  <input
                    id="chk-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Altamount Road, Cumballa Hill"
                    className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-black"
                  />
                  {errors.address && (
                    <p role="alert" className="mt-1 text-xs text-red-600">{errors.address}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="chk-state" className="block text-xs font-medium text-neutral-700 mb-1">
                    Indian State / UT
                  </label>
                  <select
                    id="chk-state"
                    value={stateName}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-lg focus:border-black"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st.state} value={st.state}>
                        {st.state}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="chk-city" className="block text-xs font-medium text-neutral-700 mb-1">
                      City
                    </label>
                    <input
                      id="chk-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Mumbai"
                      className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-black"
                    />
                    {errors.city && (
                      <p role="alert" className="mt-1 text-xs text-red-600">{errors.city}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="chk-postal" className="block text-xs font-medium text-neutral-700 mb-1">
                      6-Digit PIN Code
                    </label>
                    <input
                      id="chk-postal"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="400026"
                      className="w-full px-3.5 py-2.5 text-sm font-mono border border-neutral-300 rounded-lg focus:border-black"
                    />
                    {errors.postalCode && (
                      <p role="alert" className="mt-1 text-xs text-red-600">{errors.postalCode}</p>
                    )}
                  </div>
                </div>

                {/* Live Delivery Classification Card */}
                <div
                  data-testid="checkout-delivery-preview"
                  className={`p-3.5 border text-xs space-y-1 ${
                    liveDeliveryEstimate.zone === 'current_city'
                      ? 'bg-[#F3FBF6] border-emerald-700/25 text-emerald-950'
                      : 'bg-[#FAF6F0] border-[#DFBE7B]/50 text-neutral-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                      {liveDeliveryEstimate.zoneLabel}
                    </span>
                    <span className="font-mono text-[11px]">{liveDeliveryEstimate.etaWindow}</span>
                  </div>
                  <p className="text-[11px] opacity-85 leading-relaxed">
                    Route: {STORE_ORIGIN.hub} → {liveDeliveryEstimate.destinationHub}
                  </p>
                </div>
              </fieldset>

              {/* Payment Gateway Selector (Razorpay explicitly NOT connected yet) */}
              <fieldset className="space-y-3 pt-2 border-t border-neutral-200">
                <legend className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  2. Payment Method &amp; Gateway Setup
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      {
                        id: 'razorpay_pending',
                        label: 'Razorpay',
                        sub: 'Not Connected Yet',
                        Icon: Wallet,
                      },
                      {
                        id: 'whatsapp_quote',
                        label: 'WhatsApp Quote',
                        sub: 'Direct Confirmation',
                        Icon: MessageCircle,
                      },
                      {
                        id: 'wire_escrow',
                        label: 'Bank NEFT / RTGS',
                        sub: 'Insured Escrow',
                        Icon: Building2,
                      },
                      {
                        id: 'cod_salon',
                        label: 'Salon / Insured COD',
                        sub: 'Pay at Handover',
                        Icon: MapPin,
                      },
                    ] as const
                  ).map(({ id, label, sub, Icon }) => {
                    const selected = gateway === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        data-testid={`gateway-opt-${id}`}
                        onClick={() => {
                          setGateway(id);
                          setErrors({});
                        }}
                        className={`flex items-start gap-2.5 p-3 rounded-lg border text-left transition-all ${
                          selected
                            ? 'border-black bg-[#FFF8F4] text-neutral-950 shadow-sm'
                            : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <span className="block text-xs font-semibold leading-tight">{label}</span>
                          <span className="block text-[10px] text-neutral-500 mt-0.5">{sub}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Razorpay Explicitly Unconnected Notice */}
                {gateway === 'razorpay_pending' && (
                  <div
                    data-testid="razorpay-not-connected-notice"
                    className="p-4 bg-[#FFFBEB] border border-amber-500/45 text-xs text-amber-950 space-y-2 leading-relaxed"
                  >
                    <div className="flex items-center gap-2 font-semibold text-amber-950">
                      <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                      <span>Razorpay Gateway Not Connected Yet</span>
                    </div>
                    <p>
                      Razorpay (UPI, Cards, NetBanking) is intentionally disconnected right now so you can plug in your live Razorpay Key ID or any preferred payment gateway later.
                    </p>
                    <p className="text-[11px] text-amber-900/90">
                      Submitting now creates a <strong>Gateway-Hold Reservation</strong> with an Order ID and live Delivery Tracking number — no online payment is charged yet.
                    </p>
                  </div>
                )}

                {gateway === 'whatsapp_quote' && (
                  <div className="p-4 bg-[#F3FBF6] border border-emerald-700/25 text-xs text-emerald-950 leading-relaxed space-y-1.5">
                    <p className="font-semibold">Instant WhatsApp Quotation &amp; Order Reservation</p>
                    <p>
                      We reserve your jewellery in our Zaveri Bazaar vault and generate a formatted INR WhatsApp quotation link so our desk can confirm purity, live gold/diamond pricing, and payment mode directly on WhatsApp.
                    </p>
                  </div>
                )}

                {gateway === 'cod_salon' && (
                  <div className="p-4 bg-[#FAF7F5] border border-neutral-200 text-xs text-neutral-700 leading-relaxed">
                    Inspect your BIS-hallmarked piece and GIA certificate at our Mumbai / Jaipur salon or upon OTP-verified armored handover before settling via UPI, Cheque, or NEFT.
                  </div>
                )}

                {gateway === 'wire_escrow' && (
                  <div className="space-y-2.5 pt-1">
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      Recommended for high-value bridal &amp; solitaire orders. Enter your bank transfer or client account reference to lock vault allocation.
                    </p>
                    <div>
                      <label htmlFor="chk-wire" className="block text-xs font-medium text-neutral-700 mb-1">
                        Bank Account Holder / NEFT Reference
                      </label>
                      <input
                        id="chk-wire"
                        type="text"
                        value={wireReference}
                        onChange={(e) => setWireReference(e.target.value)}
                        placeholder="Kapoor Family Trust — NEFT Ref"
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-black"
                      />
                      {errors.wireReference && (
                        <p role="alert" className="mt-1 text-xs text-red-600">{errors.wireReference}</p>
                      )}
                    </div>
                  </div>
                )}
              </fieldset>
            </div>

            <div className="px-6 py-5 border-t border-neutral-200 bg-[#FAF7F5] space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-neutral-600">Quotation Total (incl. 3% GST)</span>
                <span className="font-mono tabular-nums text-lg font-bold text-neutral-950">
                  {formatCurrency(totals.total)}
                </span>
              </div>
              <button
                type="submit"
                disabled={isProcessing}
                data-testid="checkout-submit-btn"
                className="specular-sheen magnetic-cta w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-black text-white text-sm font-medium hover:bg-neutral-900 disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4 text-[#FBD6C0]" aria-hidden="true" />
                <span>
                  {isProcessing
                    ? 'Reserving Jewellery Order...'
                    : gateway === 'razorpay_pending'
                      ? `Reserve Order (${formatCurrency(totals.total)} · Pay Later)`
                      : gateway === 'whatsapp_quote'
                        ? `Reserve & Get WhatsApp Quote (${formatCurrency(totals.total)})`
                        : `Confirm Order · ${formatCurrency(totals.total)}`}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Confirmed Receipt + Track Delivery Live + WhatsApp Confirmation */}
        {step === 'confirmed' && confirmedOrder && confirmedTracking && (
          <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-full bg-[#FCE7DC] flex items-center justify-center text-neutral-950">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-serif text-2xl font-medium text-neutral-950">
                Thank you, {confirmedOrder.customerName}
              </h3>
              <p className="mt-1.5 text-sm text-neutral-600">
                Order <span className="font-mono font-semibold text-neutral-950">{confirmedOrder.id}</span> is reserved and live tracking{' '}
                <span className="font-mono font-semibold text-neutral-950">{confirmedTracking.trackingNumber}</span> is now active.
              </p>

              <dl className="mt-5 p-4 bg-[#FAF7F5] border border-neutral-200 space-y-2.5 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-neutral-500">Payment Mode</dt>
                  <dd className="font-medium text-neutral-950 text-right">
                    {GATEWAY_LABELS[confirmedOrder.paymentGateway]}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-neutral-500">Payment Status</dt>
                  <dd className="font-semibold text-amber-800">
                    {confirmedOrder.paymentStatus ?? 'Pending Gateway'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-neutral-500">Delivery Zone</dt>
                  <dd className="font-semibold text-emerald-800 text-right">
                    {confirmedTracking.estimate.zoneLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-neutral-500">Tracking Number</dt>
                  <dd className="font-mono font-semibold text-neutral-950">
                    {confirmedTracking.trackingNumber}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-neutral-500">Insured Destination</dt>
                  <dd className="text-right text-neutral-950 max-w-[60%]">
                    {confirmedOrder.shippingAddress}
                  </dd>
                </div>
                <div className="pt-2 border-t border-neutral-200 flex justify-between text-sm font-semibold">
                  <dt className="text-neutral-900">Quotation Total</dt>
                  <dd className="font-mono tabular-nums text-neutral-950">
                    {formatCurrency(confirmedOrder.total)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Pieces Reserved
                </p>
                {confirmedOrder.items.map((line, i) => (
                  <div
                    key={`${line.productId}-${i}`}
                    className="flex justify-between text-sm py-1.5 border-b border-neutral-100"
                  >
                    <span className="text-neutral-800">
                      {line.name} × {line.quantity}
                    </span>
                    <span className="font-mono tabular-nums text-neutral-900">
                      {formatCurrency(line.unitPrice * line.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-7 space-y-2.5">
              <button
                type="button"
                data-testid="confirmed-track-live-btn"
                onClick={() => {
                  const id = confirmedOrder.id;
                  handleClose();
                  onTrackOrder(id);
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-black text-white text-sm font-medium hover:bg-neutral-800 transition-colors"
              >
                <Truck className="w-4 h-4 text-[#ECD49D]" aria-hidden="true" />
                <span>Track Delivery Live ({confirmedTracking.trackingNumber})</span>
              </button>

              <a
                href={buildOrderTrackingWhatsAppUrl(confirmedOrder, confirmedTracking)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Send Order Quotation on WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onViewInDashboard();
                }}
                className="w-full py-2.5 px-6 rounded-full border border-neutral-300 text-neutral-900 text-xs font-medium hover:border-black transition-colors"
              >
                View Order in Executive Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

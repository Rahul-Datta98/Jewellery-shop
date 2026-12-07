import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Navigation,
  Package,
  Plane,
  Search,
  ShieldCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import { Order } from '../types/store';
import { formatCurrency, GATEWAY_LABELS } from '../utils/commerce';
import {
  INDIAN_STATES,
  STORE_ORIGIN,
  buildOrderTrackingDetails,
  buildOrderTrackingWhatsAppUrl,
  classifyDeliveryZone,
} from '../utils/delivery';

interface DeliveryTrackerViewProps {
  orders: Order[];
  initialOrderId?: string | null;
  onExploreGallery: () => void;
}

export function DeliveryTrackerView({
  orders,
  initialOrderId,
  onExploreGallery,
}: DeliveryTrackerViewProps) {
  const [searchQuery, setSearchQuery] = useState(initialOrderId ?? orders[0]?.id ?? '');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    initialOrderId ?? orders[0]?.id ?? '',
  );
  const [lookupError, setLookupError] = useState('');

  // Interactive City & State Estimator state
  const [estState, setEstState] = useState('Karnataka');
  const [estCity, setEstCity] = useState('Bengaluru');
  const [estPin, setEstPin] = useState('560001');

  useEffect(() => {
    if (initialOrderId) {
      setSelectedOrderId(initialOrderId);
      setSearchQuery(initialOrderId);
      setLookupError('');
    }
  }, [initialOrderId]);

  const activeOrder = useMemo(() => {
    return orders.find((o) => o.id === selectedOrderId) ?? orders[0] ?? null;
  }, [orders, selectedOrderId]);

  const trackingDetails = useMemo(() => {
    return activeOrder ? buildOrderTrackingDetails(activeOrder) : null;
  }, [activeOrder]);

  const liveEstimate = useMemo(
    () => classifyDeliveryZone(estCity, estState, estPin, 250000),
    [estCity, estState, estPin],
  );

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      setLookupError('Enter an Order ID (e.g. SJ-2026-1091) or Tracking Number.');
      return;
    }

    const found = orders.find((order) => {
      const details = buildOrderTrackingDetails(order);
      return (
        order.id.toLowerCase() === q ||
        details.trackingNumber.toLowerCase() === q ||
        order.customerEmail.toLowerCase() === q
      );
    });

    if (!found) {
      setLookupError(
        `No shipment found for "${searchQuery.trim()}". Select a recent shipment below or verify your Order ID.`,
      );
      return;
    }

    setLookupError('');
    setSelectedOrderId(found.id);
  };

  const handleEstimatorStateChange = (newState: string) => {
    setEstState(newState);
    const rule = INDIAN_STATES.find((r) => r.state === newState);
    if (rule && rule.majorCities[0]) {
      setEstCity(rule.majorCities[0]);
      if (newState === 'Maharashtra') setEstPin('400026');
      else if (newState === 'Delhi NCR') setEstPin('110003');
      else if (newState === 'Karnataka') setEstPin('560001');
      else if (newState === 'Rajasthan') setEstPin('302003');
      else if (newState === 'Telangana') setEstPin('500033');
      else if (newState === 'Gujarat') setEstPin('380015');
      else setEstPin('');
    }
  };

  return (
    <div className="min-h-screen indian-art-ivory-bg pb-20">
      {/* Royal Obsidian Header Band */}
      <section className="indian-art-obsidian-soft text-white border-b border-[#DFBE7B]/35 py-12 sm:py-14">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#ECD49D]">
              Insured Pan-India Vault Logistics
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-[38px] text-white leading-tight">
              Delivery Tracking &amp; Coverage
            </h1>
            <p className="mt-2.5 font-serif text-[18px] text-neutral-300 max-w-2xl leading-relaxed">
              Track your BIS-hallmarked jewellery live across <strong className="text-[#ECD49D] font-medium">Current City ({STORE_ORIGIN.city} Same-Day Vault Concierge)</strong> and <strong className="text-[#ECD49D] font-medium">Other Indian States (Armored Air Transit)</strong>.
            </p>
          </div>

          <form
            onSubmit={handleLookupSubmit}
            className="w-full lg:w-[420px] flex gap-2"
            aria-label="Track order by ID or tracking number"
          >
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Order ID or Tracking (e.g. SJ-2026-1091)"
                aria-label="Order ID or Tracking Number"
                className="w-full pl-10 pr-3 py-3 text-sm bg-white/95 text-neutral-950 border border-[#DFBE7B]/40 rounded-lg focus:outline-none focus:border-[#ECD49D]"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-3 rounded-lg bg-[#DFBE7B] text-black text-xs font-bold uppercase tracking-wider hover:bg-[#ECD49D] transition-colors whitespace-nowrap"
            >
              Track
            </button>
          </form>
        </div>

        {lookupError && (
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 mt-3">
            <p role="alert" className="text-xs text-amber-300">
              {lookupError}
            </p>
          </div>
        )}
      </section>

      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-10 space-y-8">
        {/* Quick Select Shipments (Current City & Other States) */}
        <div className="bg-white/92 backdrop-blur-md border border-[#DFBE7B]/35 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-600">
              Recent Insured Dispatches — Click to Inspect Live Route
            </p>
            <span className="text-xs text-neutral-500">
              Origin Hub: <strong className="text-neutral-900">{STORE_ORIGIN.hub}</strong>
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {orders.slice(0, 6).map((order) => {
              const details = buildOrderTrackingDetails(order);
              const isSelected = activeOrder?.id === order.id;
              const isLocal = details.estimate.zone === 'current_city';
              return (
                <button
                  key={order.id}
                  type="button"
                  data-testid={`track-chip-${order.id}`}
                  onClick={() => {
                    setSelectedOrderId(order.id);
                    setSearchQuery(order.id);
                    setLookupError('');
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs rounded-lg border transition-all ${
                    isSelected
                      ? 'bg-black text-white border-black shadow-sm'
                      : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-500'
                  }`}
                >
                  <span className="font-mono font-semibold">{order.id}</span>
                  <span className="opacity-60">·</span>
                  <span>
                    {details.estimate.destinationCity} ({isLocal ? 'Current City' : details.estimate.destinationState})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 12-Column Split: Live Order Tracker (7) + City/State Estimator (5) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Cols: Active Shipment Live Tracker */}
          <div className="lg:col-span-7 space-y-6">
            {activeOrder && trackingDetails ? (
              <div
                data-testid="active-tracking-card"
                className="bg-white/95 backdrop-blur-md border border-[#DFBE7B]/40 shadow-[0_24px_60px_-28px_rgba(24,18,12,0.18)] overflow-hidden"
              >
                {/* Zone Banner */}
                <div
                  className={`px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b ${
                    trackingDetails.estimate.zone === 'current_city'
                      ? 'bg-[#F3FBF6] border-emerald-700/20 text-emerald-950'
                      : 'bg-[#FAF3E6] border-[#DFBE7B]/40 text-[#5C3A16]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {trackingDetails.estimate.zone === 'current_city' ? (
                      <Truck className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                    ) : (
                      <Plane className="w-5 h-5 text-[#9A5E3B] shrink-0" aria-hidden="true" />
                    )}
                    <div>
                      <p
                        data-testid="tracker-zone-label"
                        className="text-xs font-bold uppercase tracking-wider"
                      >
                        {trackingDetails.estimate.zoneLabel}
                      </p>
                      <p className="text-xs opacity-85">
                        {trackingDetails.estimate.carrier} · ETA: {trackingDetails.estimate.etaWindow}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold px-3 py-1 bg-white/90 border border-current/20 rounded-md">
                    {trackingDetails.trackingNumber}
                  </span>
                </div>

                {/* Shipment Summary Header */}
                <div className="p-6 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-neutral-200/80">
                    <div>
                      <p className="text-xs text-neutral-500">Order Reference</p>
                      <h2 className="mt-0.5 font-serif text-2xl font-medium text-neutral-950">
                        {activeOrder.id} — {activeOrder.customerName}
                      </h2>
                      <p className="mt-1 text-xs text-neutral-600 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#9A5E3B] shrink-0" aria-hidden="true" />
                        <span>{activeOrder.shippingAddress}</span>
                      </p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <p className="text-xs text-neutral-500">Status</p>
                      <p className="mt-0.5 text-sm font-bold text-neutral-950">
                        {activeOrder.status}
                      </p>
                      <p className="mt-1 font-mono text-sm font-semibold text-neutral-900">
                        {formatCurrency(activeOrder.total)}
                      </p>
                    </div>
                  </div>

                  {/* Origin → Destination Strip & Progress */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-neutral-700">
                        From: <strong className="text-neutral-950">{STORE_ORIGIN.city}, MH</strong>
                      </span>
                      <span className="font-mono text-neutral-500">
                        {trackingDetails.progressPct}% Complete
                      </span>
                      <span className="font-medium text-neutral-700">
                        To:{' '}
                        <strong className="text-neutral-950">
                          {trackingDetails.estimate.destinationCity}, {trackingDetails.estimate.destinationState}
                        </strong>
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-neutral-100 rounded-full overflow-hidden border border-neutral-200/70">
                      <div
                        className="h-full bg-gradient-to-r from-[#8F5922] via-[#C69749] to-[#15803D] transition-all duration-500"
                        style={{ width: `${trackingDetails.progressPct}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500 pt-1">
                      <span>
                        Payment: <strong className="text-neutral-800">{GATEWAY_LABELS[activeOrder.paymentGateway]}</strong>
                        {activeOrder.paymentStatus ? ` (${activeOrder.paymentStatus})` : ''}
                      </span>
                      <span className="font-mono">Ref: {activeOrder.paymentReference}</span>
                    </div>
                  </div>

                  {/* Step-by-Step Checkpoint Timeline */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-4">
                      Insured Chain-of-Custody Milestones ({trackingDetails.checkpoints.length} Stages)
                    </h3>
                    <ol className="space-y-4">
                      {trackingDetails.checkpoints.map((cp, index) => {
                        const isLast = index === trackingDetails.checkpoints.length - 1;
                        return (
                          <li key={cp.id} className="relative flex gap-4">
                            {!isLast && (
                              <span
                                aria-hidden="true"
                                className={`absolute left-[13px] top-7 bottom-[-20px] w-[2px] ${
                                  cp.state === 'completed'
                                    ? 'bg-emerald-600/70'
                                    : 'bg-neutral-200'
                                }`}
                              />
                            )}
                            <div className="relative z-10 mt-0.5 shrink-0">
                              {cp.state === 'completed' && (
                                <CheckCircle2 className="w-7 h-7 text-emerald-700 bg-white rounded-full" />
                              )}
                              {cp.state === 'current' && (
                                <span className="w-7 h-7 rounded-full bg-[#FEF3C7] border-2 border-[#B45309] flex items-center justify-center">
                                  <Navigation className="w-3.5 h-3.5 text-[#92400E]" />
                                </span>
                              )}
                              {cp.state === 'upcoming' && (
                                <span className="w-7 h-7 rounded-full bg-white border-2 border-neutral-300 flex items-center justify-center">
                                  <Clock className="w-3.5 h-3.5 text-neutral-400" />
                                </span>
                              )}
                              {cp.state === 'cancelled' && (
                                <XCircle className="w-7 h-7 text-red-600 bg-white rounded-full" />
                              )}
                            </div>

                            <div className="flex-1 pb-2">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <p
                                  className={`text-sm font-semibold ${
                                    cp.state === 'upcoming'
                                      ? 'text-neutral-500'
                                      : 'text-neutral-950'
                                  }`}
                                >
                                  {cp.title}
                                </p>
                                <span className="font-mono text-[11px] text-neutral-500">
                                  {cp.timestamp}
                                </span>
                              </div>
                              <p className="text-xs font-medium text-[#8F5922] mt-0.5">
                                {cp.location}
                              </p>
                              <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                                {cp.detail}
                              </p>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* Pieces & Direct WhatsApp Concierge */}
                  <div className="pt-5 border-t border-neutral-200/80 space-y-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                        Insured Pieces in This Parcel
                      </p>
                      <div className="space-y-1.5">
                        {activeOrder.items.map((item, idx) => (
                          <div
                            key={`${item.productId}-${idx}`}
                            className="flex items-center justify-between text-xs py-1.5 border-b border-neutral-100 last:border-none"
                          >
                            <span className="text-neutral-800">
                              <Package className="w-3.5 h-3.5 inline mr-1.5 text-[#9A5E3B]" aria-hidden="true" />
                              {item.name} ({item.metal}, Size {item.size}) × {item.quantity}
                            </span>
                            <span className="font-mono font-semibold text-neutral-950">
                              {formatCurrency(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <a
                        href={buildOrderTrackingWhatsAppUrl(activeOrder, trackingDetails)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>WhatsApp Concierge for Live Delivery Update</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-neutral-200 p-10 text-center">
                <p className="font-serif text-xl text-neutral-900">No shipments yet</p>
                <button
                  type="button"
                  onClick={onExploreGallery}
                  className="mt-4 px-6 py-2.5 rounded-full bg-black text-white text-xs font-medium"
                >
                  Browse Jewellery Gallery
                </button>
              </div>
            )}
          </div>

          {/* Right 5 Cols: Current City & Other States Delivery Estimator */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white/95 backdrop-blur-md border border-[#DFBE7B]/40 p-6 space-y-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8F5922]">
                  Instant Serviceability Check
                </p>
                <h2 className="mt-1 font-serif text-2xl font-medium text-neutral-950">
                  Current City &amp; Other States Estimator
                </h2>
                <p className="mt-1 text-xs text-neutral-600 leading-relaxed">
                  Check insured delivery timelines from our Zaveri Bazaar, Mumbai vault to Mumbai addresses or any Indian state.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="est-state" className="block text-xs font-semibold text-neutral-700 mb-1">
                    Select Indian State / UT
                  </label>
                  <select
                    id="est-state"
                    value={estState}
                    onChange={(e) => handleEstimatorStateChange(e.target.value)}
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
                    <label htmlFor="est-city" className="block text-xs font-semibold text-neutral-700 mb-1">
                      City
                    </label>
                    <input
                      id="est-city"
                      type="text"
                      value={estCity}
                      onChange={(e) => setEstCity(e.target.value)}
                      placeholder="City"
                      className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-black"
                    />
                  </div>
                  <div>
                    <label htmlFor="est-pin" className="block text-xs font-semibold text-neutral-700 mb-1">
                      6-Digit PIN
                    </label>
                    <input
                      id="est-pin"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={estPin}
                      onChange={(e) => setEstPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="560001"
                      className="w-full px-3.5 py-2.5 text-sm font-mono border border-neutral-300 rounded-lg focus:border-black"
                    />
                  </div>
                </div>
              </div>

              {/* Estimator Output Card */}
              <div
                data-testid="estimator-result-card"
                className={`p-4 border space-y-2.5 ${
                  liveEstimate.zone === 'current_city'
                    ? 'bg-[#F3FBF6] border-emerald-700/30 text-emerald-950'
                    : 'bg-[#FAF6F0] border-[#DFBE7B]/50 text-neutral-900'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {liveEstimate.badgeText}
                  </span>
                  <span className="font-mono text-xs font-semibold">
                    {liveEstimate.etaWindow}
                  </span>
                </div>
                <p className="text-xs leading-relaxed">
                  <strong>{liveEstimate.zoneLabel}</strong>
                  <br />
                  Hub: {liveEstimate.destinationHub}
                </p>
                <p className="text-[11px] opacity-85 leading-relaxed">{liveEstimate.notes}</p>
                <p className="text-[11px] font-semibold flex items-center gap-1.5 pt-1 border-t border-current/15">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Complimentary 100% insured delivery on orders above ₹45,000</span>
                </p>
              </div>
            </div>

            {/* Pan-India State Transit Matrix */}
            <div className="bg-white/95 backdrop-blur-md border border-[#DFBE7B]/40 p-6">
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="w-4 h-4 text-[#9A5E3B]" aria-hidden="true" />
                <h3 className="font-serif text-lg font-medium text-neutral-950">
                  Pan-India Insured Dispatch Zones
                </h3>
              </div>
              <div className="divide-y divide-neutral-100 text-xs">
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-emerald-900">
                      Current City: Mumbai / Navi Mumbai / Thane
                    </p>
                    <p className="text-[11px] text-neutral-500">PIN 400xxx · 401xxx · Vault Concierge</p>
                  </div>
                  <span className="font-mono font-semibold text-emerald-800 whitespace-nowrap">
                    Same Day / 24h
                  </span>
                </div>
                {INDIAN_STATES.slice(1, 8).map((rule) => (
                  <div
                    key={rule.code}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-medium text-neutral-900">{rule.state}</p>
                      <p className="text-[11px] text-neutral-500">{rule.regionalHub}</p>
                    </div>
                    <span className="font-mono text-neutral-700 whitespace-nowrap">
                      {rule.etaDays}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

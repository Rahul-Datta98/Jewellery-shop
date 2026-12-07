import {
  CartItem,
  CartTotals,
  DeliveryCheckpoint,
  DeliveryEstimate,
  DeliveryZone,
  MetalFinish,
  Order,
  OrderTrackingDetails,
  Product,
} from '../types/store';
import {
  FREE_SHIPPING_THRESHOLD,
  INSURED_SHIPPING_FEE,
  TAX_RATE,
  formatCurrency,
} from './commerce';

export const STORE_ORIGIN = {
  brand: 'Solid Jewellery',
  city: 'Mumbai',
  state: 'Maharashtra',
  hub: 'Zaveri Bazaar Vault, Mumbai',
  pincode: '400002',
  whatsappNumber: '919820155100',
  whatsappDisplay: '+91 98201 55100',
} as const;

export interface IndianStateTransitRule {
  state: string;
  code: string;
  regionalHub: string;
  etaDays: string;
  majorCities: string[];
}

export const INDIAN_STATES: IndianStateTransitRule[] = [
  {
    state: 'Maharashtra',
    code: 'MH',
    regionalHub: 'Mumbai Zaveri Bazaar & Pune Armored Hub',
    etaDays: '1–2 Business Days',
    majorCities: ['Mumbai', 'Navi Mumbai', 'Thane', 'Pune', 'Nagpur', 'Nashik'],
  },
  {
    state: 'Delhi NCR',
    code: 'DL',
    regionalHub: 'New Delhi IGI Armored Air Vault',
    etaDays: '2–3 Business Days',
    majorCities: ['New Delhi', 'Gurugram', 'Noida', 'Faridabad'],
  },
  {
    state: 'Karnataka',
    code: 'KA',
    regionalHub: 'Bengaluru Kempegowda Vault Hub',
    etaDays: '2–3 Business Days',
    majorCities: ['Bengaluru', 'Mysuru', 'Mangaluru'],
  },
  {
    state: 'Gujarat',
    code: 'GJ',
    regionalHub: 'Ahmedabad & Surat Diamond Vault Hub',
    etaDays: '2 Business Days',
    majorCities: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
  },
  {
    state: 'Rajasthan',
    code: 'RJ',
    regionalHub: 'Jaipur Johari Bazaar Heritage Vault',
    etaDays: '2–3 Business Days',
    majorCities: ['Jaipur', 'Udaipur', 'Jodhpur'],
  },
  {
    state: 'Telangana',
    code: 'TG',
    regionalHub: 'Hyderabad Jubilee Hills Armored Hub',
    etaDays: '2–3 Business Days',
    majorCities: ['Hyderabad', 'Secunderabad', 'Warangal'],
  },
  {
    state: 'Tamil Nadu',
    code: 'TN',
    regionalHub: 'Chennai T. Nagar Insured Vault Hub',
    etaDays: '3–4 Business Days',
    majorCities: ['Chennai', 'Coimbatore', 'Madurai'],
  },
  {
    state: 'West Bengal',
    code: 'WB',
    regionalHub: 'Kolkata Park Street Armored Hub',
    etaDays: '3–4 Business Days',
    majorCities: ['Kolkata', 'Siliguri', 'Howrah'],
  },
  {
    state: 'Uttar Pradesh',
    code: 'UP',
    regionalHub: 'Lucknow & Noida Regional Vault Hub',
    etaDays: '3–4 Business Days',
    majorCities: ['Lucknow', 'Kanpur', 'Varanasi', 'Agra'],
  },
  {
    state: 'Kerala',
    code: 'KL',
    regionalHub: 'Kochi MG Road Insured Air Hub',
    etaDays: '3–4 Business Days',
    majorCities: ['Kochi', 'Thiruvananthapuram', 'Kozhikode'],
  },
  {
    state: 'Punjab & Chandigarh',
    code: 'PB',
    regionalHub: 'Chandigarh Sector 17 Armored Hub',
    etaDays: '3–4 Business Days',
    majorCities: ['Chandigarh', 'Ludhiana', 'Amritsar'],
  },
  {
    state: 'Madhya Pradesh',
    code: 'MP',
    regionalHub: 'Indore & Bhopal Regional Vault Hub',
    etaDays: '3–4 Business Days',
    majorCities: ['Indore', 'Bhopal', 'Gwalior'],
  },
  {
    state: 'Goa',
    code: 'GA',
    regionalHub: 'Panaji Insured Express Hub',
    etaDays: '2–3 Business Days',
    majorCities: ['Panaji', 'Margao', 'Vasco da Gama'],
  },
  {
    state: 'Other Indian State / UT',
    code: 'IN',
    regionalHub: 'Pan-India Sequel / BlueDart High-Value Air Hub',
    etaDays: '4–5 Business Days',
    majorCities: ['Bhubaneswar', 'Guwahati', 'Patna', 'Dehradun', 'Ranchi'],
  },
];

const CURRENT_CITY_ALIASES = new Set([
  'mumbai',
  'bombay',
  'navi mumbai',
  'thane',
  'bandra',
  'juhu',
  'andheri',
  'colaba',
  'worli',
  'malabar hill',
  'powai',
]);

export function sanitizeWhatsAppDigits(rawPhone?: string): string {
  const digits = (rawPhone ?? STORE_ORIGIN.whatsappNumber).replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits.length >= 10 ? digits : STORE_ORIGIN.whatsappNumber;
}

export function isCurrentCityLocation(
  city: string,
  state?: string,
  postalCode?: string,
): boolean {
  const normalizedCity = city.trim().toLowerCase();
  const normalizedState = (state ?? '').trim().toLowerCase();
  const pin = (postalCode ?? '').replace(/\D/g, '');

  if (pin.length === 6 && (pin.startsWith('400') || pin.startsWith('401'))) {
    return true;
  }

  if (CURRENT_CITY_ALIASES.has(normalizedCity)) {
    if (!normalizedState || normalizedState.includes('maharashtra') || normalizedState === 'mh') {
      return true;
    }
  }

  if (normalizedCity.includes('mumbai')) {
    return true;
  }

  return false;
}

export function inferDestinationFromAddress(address: string): {
  city: string;
  state: string;
  postalCode: string;
} {
  const pinMatch = address.match(/\b(\d{6})\b/);
  const postalCode = pinMatch ? pinMatch[1] : '';
  const lower = address.toLowerCase();

  if (lower.includes('mumbai') || postalCode.startsWith('400') || postalCode.startsWith('401')) {
    return { city: 'Mumbai', state: 'Maharashtra', postalCode: postalCode || '400026' };
  }
  if (lower.includes('pune') || postalCode.startsWith('411')) {
    return { city: 'Pune', state: 'Maharashtra', postalCode: postalCode || '411001' };
  }
  if (lower.includes('delhi') || lower.includes('gurugram') || lower.includes('noida') || postalCode.startsWith('110')) {
    return { city: 'New Delhi', state: 'Delhi NCR', postalCode: postalCode || '110003' };
  }
  if (lower.includes('bengaluru') || lower.includes('bangalore') || postalCode.startsWith('560')) {
    return { city: 'Bengaluru', state: 'Karnataka', postalCode: postalCode || '560001' };
  }
  if (lower.includes('jaipur') || postalCode.startsWith('302')) {
    return { city: 'Jaipur', state: 'Rajasthan', postalCode: postalCode || '302003' };
  }
  if (lower.includes('hyderabad') || postalCode.startsWith('500')) {
    return { city: 'Hyderabad', state: 'Telangana', postalCode: postalCode || '500034' };
  }
  if (lower.includes('chennai') || postalCode.startsWith('600')) {
    return { city: 'Chennai', state: 'Tamil Nadu', postalCode: postalCode || '600017' };
  }
  if (lower.includes('ahmedabad') || lower.includes('surat') || postalCode.startsWith('380') || postalCode.startsWith('395')) {
    return { city: lower.includes('surat') ? 'Surat' : 'Ahmedabad', state: 'Gujarat', postalCode: postalCode || '380009' };
  }
  if (lower.includes('kolkata') || postalCode.startsWith('700')) {
    return { city: 'Kolkata', state: 'West Bengal', postalCode: postalCode || '700016' };
  }

  return {
    city: address.split(',').slice(-1)[0]?.trim() || 'Interstate Destination',
    state: 'Other Indian State / UT',
    postalCode: postalCode || '—',
  };
}

export function classifyDeliveryZone(
  city: string,
  state: string,
  postalCode = '',
  orderSubtotal = FREE_SHIPPING_THRESHOLD,
): DeliveryEstimate {
  const cleanCity = city.trim() || 'Mumbai';
  const cleanPin = postalCode.replace(/\D/g, '').slice(0, 6);
  const currentCity = isCurrentCityLocation(cleanCity, state, cleanPin);
  const isComplimentaryShipping = orderSubtotal >= FREE_SHIPPING_THRESHOLD;
  const shippingFee = isComplimentaryShipping ? 0 : INSURED_SHIPPING_FEE;

  if (currentCity) {
    return {
      zone: 'current_city',
      zoneLabel: 'Current City — Mumbai Local Express',
      badgeText: 'Same-City Vault Concierge',
      carrier: 'Solid Jewellery Armored City Concierge',
      etaWindow: 'Same Day / Within 24 Hours',
      originHub: STORE_ORIGIN.hub,
      destinationHub: `${cleanCity} White-Glove Handover`,
      destinationCity: cleanCity,
      destinationState: 'Maharashtra',
      postalCode: cleanPin || '400001',
      shippingFee,
      isComplimentaryShipping,
      requiresAirTransit: false,
      notes:
        'Tamper-proof sealed vault box delivered directly from our Zaveri Bazaar flagship with live OTP & photo-ID handover.',
    };
  }

  const matchedRule =
    INDIAN_STATES.find(
      (rule) =>
        rule.state.toLowerCase() === state.trim().toLowerCase() ||
        rule.code.toLowerCase() === state.trim().toLowerCase(),
    ) ?? INDIAN_STATES[INDIAN_STATES.length - 1];

  const isSameStateOtherCity = matchedRule.state === 'Maharashtra';

  return {
    zone: 'other_state',
    zoneLabel: isSameStateOtherCity
      ? `Intercity Maharashtra — ${cleanCity}`
      : `Other State — ${matchedRule.state}`,
    badgeText: isSameStateOtherCity
      ? 'Intercity Armored Dispatch'
      : 'Interstate Armored Air Transit',
    carrier: 'Sequel / BlueDart High-Value Insured Air Vault',
    etaWindow: matchedRule.etaDays,
    originHub: `${STORE_ORIGIN.hub} → Mumbai CSI Air Vault`,
    destinationHub: matchedRule.regionalHub,
    destinationCity: cleanCity,
    destinationState: matchedRule.state,
    postalCode: cleanPin || '—',
    shippingFee,
    isComplimentaryShipping,
    requiresAirTransit: !isSameStateOtherCity,
    notes:
      '100% transit-insured interstate air dispatch with dual-seal security pouch, BIS/GIA dossier, and mandatory OTP recipient verification.',
  };
}

export function generateTrackingNumber(orderId: string, zone: DeliveryZone): string {
  const numericSuffix = orderId.replace(/\D/g, '').slice(-4) || '1001';
  return zone === 'current_city'
    ? `SJ-MUM-${numericSuffix}`
    : `SJ-IND-${numericSuffix}`;
}

function formatCheckpointDate(baseIso: string, offsetHours: number): string {
  const d = new Date(new Date(baseIso).getTime() + offsetHours * 3600 * 1000);
  if (Number.isNaN(d.getTime())) return 'Scheduled';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildOrderTrackingDetails(order: Order): OrderTrackingDetails {
  const inferred = inferDestinationFromAddress(order.shippingAddress);
  const destCity = order.destinationCity || inferred.city;
  const destState = order.destinationState || inferred.state;
  const pin = order.postalCode || inferred.postalCode;

  const estimate = classifyDeliveryZone(destCity, destState, pin, order.subtotal);
  const trackingNumber =
    order.trackingNumber || generateTrackingNumber(order.id, estimate.zone);

  const rawStages =
    estimate.zone === 'current_city'
      ? [
          {
            id: 'verified',
            title: 'Order Reserved & BIS/GIA Inspection',
            location: STORE_ORIGIN.hub,
            detail:
              'Piece authenticated, hallmark verified, and sealed in velvet vault presentation case.',
            offsetHours: 0,
          },
          {
            id: 'vault-dispatch',
            title: 'Armored City Concierge Assigned',
            location: 'Kala Ghoda Dispatch Desk, Mumbai',
            detail:
              'Tamper-evident GPS pouch scanned and assigned to dedicated Mumbai white-glove courier.',
            offsetHours: 4,
          },
          {
            id: 'out-for-delivery',
            title: `Out for Same-City Handover (${destCity})`,
            location: `${destCity}, Maharashtra ${pin}`,
            detail:
              'Concierge en route to delivery address. Recipient OTP & photo-ID required at door.',
            offsetHours: 14,
          },
          {
            id: 'delivered',
            title: 'Handed Over & Signature Verified',
            location: `${destCity}, Maharashtra`,
            detail:
              'Insured delivery completed with digital receipt and GIA certificate handover.',
            offsetHours: 20,
          },
        ]
      : [
          {
            id: 'verified',
            title: 'Order Reserved & BIS/GIA Inspection',
            location: STORE_ORIGIN.hub,
            detail:
              'Jewellery authenticated, insured manifest generated, and tamper-evident seal locked.',
            offsetHours: 0,
          },
          {
            id: 'origin-air',
            title: 'Dispatched from Mumbai Air Vault',
            location: 'Mumbai CSI High-Value Air Cargo Hub, MH',
            detail:
              'Cleared high-value armored air transit security screening for interstate departure.',
            offsetHours: 12,
          },
          {
            id: 'state-hub',
            title: `Arrived at ${estimate.destinationState} Regional Vault`,
            location: estimate.destinationHub,
            detail:
              'Seal integrity re-verified at destination state hub; routed to armored local dispatch.',
            offsetHours: 36,
          },
          {
            id: 'out-for-delivery',
            title: `Out for Armored Delivery (${destCity})`,
            location: `${destCity}, ${estimate.destinationState} ${pin}`,
            detail:
              'Courier carrying sealed insured parcel for OTP-verified handover to recipient.',
            offsetHours: 54,
          },
          {
            id: 'delivered',
            title: 'Delivered & Insured Handover Complete',
            location: `${destCity}, ${estimate.destinationState}`,
            detail:
              'Signed receipt confirmed; full BIS hallmark & GIA dossier delivered.',
            offsetHours: 64,
          },
        ];

  let activeIndex = 0;
  let progressPct = 22;

  if (order.status === 'Processing') {
    activeIndex = 0;
    progressPct = estimate.zone === 'current_city' ? 28 : 22;
  } else if (order.status === 'Insured Transit') {
    activeIndex = estimate.zone === 'current_city' ? 2 : 2;
    progressPct = estimate.zone === 'current_city' ? 72 : 64;
  } else if (order.status === 'Delivered') {
    activeIndex = rawStages.length - 1;
    progressPct = 100;
  } else if (order.status === 'Cancelled') {
    activeIndex = 0;
    progressPct = 0;
  }

  const checkpoints: DeliveryCheckpoint[] = rawStages.map((stage, idx) => {
    if (order.status === 'Cancelled') {
      return {
        id: stage.id,
        title: stage.title,
        location: stage.location,
        detail: idx === 0 ? 'Order cancelled prior to armored vault dispatch.' : stage.detail,
        timestamp: idx === 0 ? formatCheckpointDate(order.createdAt, 0) : 'Cancelled',
        state: idx === 0 ? 'cancelled' : 'upcoming',
      };
    }

    if (order.status === 'Delivered') {
      return {
        id: stage.id,
        title: stage.title,
        location: stage.location,
        detail: stage.detail,
        timestamp: formatCheckpointDate(order.createdAt, stage.offsetHours),
        state: 'completed',
      };
    }

    const state: DeliveryCheckpoint['state'] =
      idx < activeIndex ? 'completed' : idx === activeIndex ? 'current' : 'upcoming';

    return {
      id: stage.id,
      title: stage.title,
      location: stage.location,
      detail: stage.detail,
      timestamp:
        state === 'upcoming'
          ? `Est. ${formatCheckpointDate(order.createdAt, stage.offsetHours)}`
          : formatCheckpointDate(order.createdAt, stage.offsetHours),
      state,
    };
  });

  const currentStageTitle =
    order.status === 'Cancelled'
      ? 'Order Cancelled'
      : order.status === 'Delivered'
        ? 'Delivered & Verified'
        : rawStages[activeIndex]?.title ?? 'Processing';

  return {
    orderId: order.id,
    trackingNumber,
    estimate,
    progressPct,
    currentStageTitle,
    checkpoints,
  };
}

export interface WhatsAppQuoteResult {
  message: string;
  whatsappUrl: string;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
}

export function buildProductWhatsAppQuote(params: {
  product: Product;
  selectedMetal: MetalFinish;
  selectedSize: string;
  quantity?: number;
  destinationCity?: string;
  destinationState?: string;
  postalCode?: string;
  customerNote?: string;
  merchantPhone?: string;
}): WhatsAppQuoteResult {
  const qty = Math.max(1, params.quantity ?? 1);
  const subtotal = Math.round(params.product.price * qty * 100) / 100;
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : INSURED_SHIPPING_FEE;
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal + shipping + tax) * 100) / 100;

  const estimate = classifyDeliveryZone(
    params.destinationCity || STORE_ORIGIN.city,
    params.destinationState || STORE_ORIGIN.state,
    params.postalCode || '',
    subtotal,
  );

  const lines = [
    `*SOLID JEWELLERY — DIRECT QUOTATION REQUEST*`,
    `--------------------------------`,
    `Piece: ${params.product.name}`,
    `SKU: ${params.product.sku} | ${params.product.certification}`,
    `Metal: ${params.selectedMetal} | Size: ${params.selectedSize} | Qty: ${qty}`,
    `Specs: ${params.product.caratWeight}, ${params.product.clarity}, ${params.product.colorGrade} Color`,
    ``,
    `*Transparent INR Price Breakdown*`,
    `Item Price: ${formatCurrency(subtotal)}`,
    `Jewelry GST (3%): ${formatCurrency(tax)}`,
    `Insured Delivery: ${shipping === 0 ? 'Complimentary' : formatCurrency(shipping)}`,
    `*Estimated Total: ${formatCurrency(total)}*`,
    ``,
    `*Delivery Route*`,
    `Zone: ${estimate.zoneLabel} (${estimate.etaWindow})`,
    `Destination: ${estimate.destinationCity}, ${estimate.destinationState}${estimate.postalCode && estimate.postalCode !== '—' ? ` - ${estimate.postalCode}` : ''}`,
    `Payment: WhatsApp Quotation / Payment Link (Razorpay ready later)`,
  ];

  if (params.customerNote?.trim()) {
    lines.push(`Client Note: ${params.customerNote.trim()}`);
  }

  lines.push(``, `Please confirm availability and share the final proforma invoice.`);

  const message = lines.join('\n');
  const digits = sanitizeWhatsAppDigits(params.merchantPhone);
  return {
    message,
    whatsappUrl: `https://wa.me/${digits}?text=${encodeURIComponent(message)}`,
    subtotal,
    tax,
    shipping,
    total,
  };
}

export function buildCartWhatsAppQuote(params: {
  items: CartItem[];
  totals: CartTotals;
  promoCode?: string;
  destinationCity?: string;
  destinationState?: string;
  postalCode?: string;
  customerName?: string;
  merchantPhone?: string;
}): WhatsAppQuoteResult {
  const estimate = classifyDeliveryZone(
    params.destinationCity || STORE_ORIGIN.city,
    params.destinationState || STORE_ORIGIN.state,
    params.postalCode || '',
    params.totals.subtotal - params.totals.discount,
  );

  const itemLines = params.items.map(
    (item, index) =>
      `${index + 1}. ${item.product.name} (${item.product.sku}) — ${item.selectedMetal}, Size ${item.selectedSize} × ${item.quantity} = ${formatCurrency(item.product.price * item.quantity)}`,
  );

  const lines = [
    `*SOLID JEWELLERY — BAG QUOTATION REQUEST*`,
    `--------------------------------`,
    ...(params.customerName?.trim() ? [`Client: ${params.customerName.trim()}`] : []),
    ...itemLines,
    ``,
    `*INR Quotation Summary*`,
    `Subtotal: ${formatCurrency(params.totals.subtotal)}`,
    ...(params.totals.discount > 0
      ? [`Promo Discount (${params.promoCode}): -${formatCurrency(params.totals.discount)}`]
      : []),
    `Insured Delivery: ${params.totals.shipping === 0 ? 'Complimentary' : formatCurrency(params.totals.shipping)}`,
    `Jewelry GST (3%): ${formatCurrency(params.totals.tax)}`,
    `*Grand Total: ${formatCurrency(params.totals.total)}*`,
    ``,
    `Delivery Estimate: ${estimate.zoneLabel} (${estimate.etaWindow})`,
    `Please send final WhatsApp quotation & payment instructions.`,
  ];

  const message = lines.join('\n');
  const digits = sanitizeWhatsAppDigits(params.merchantPhone);

  return {
    message,
    whatsappUrl: `https://wa.me/${digits}?text=${encodeURIComponent(message)}`,
    subtotal: params.totals.subtotal,
    tax: params.totals.tax,
    shipping: params.totals.shipping,
    total: params.totals.total,
  };
}

export function buildOrderTrackingWhatsAppUrl(
  order: Order,
  tracking: OrderTrackingDetails,
  merchantPhone?: string,
): string {
  const message = [
    `*SOLID JEWELLERY — ORDER & DELIVERY UPDATE*`,
    `Order ID: ${order.id}`,
    `Tracking No: ${tracking.trackingNumber}`,
    `Client: ${order.customerName}`,
    `Route: ${STORE_ORIGIN.city} → ${tracking.estimate.destinationCity}, ${tracking.estimate.destinationState} (${tracking.estimate.badgeText})`,
    `Amount: ${formatCurrency(order.total)}`,
    `Status: ${order.status} — ${tracking.currentStageTitle}`,
    ``,
    `Please share the latest insured courier update or WhatsApp payment confirmation.`,
  ].join('\n');

  const digits = sanitizeWhatsAppDigits(merchantPhone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

import {
  AnalyticsSummary,
  CartItem,
  CartTotals,
  CategoryMetric,
  Customer,
  CustomerTier,
  GatewayMetric,
  MetalFinish,
  Order,
  PaymentGateway,
  Product,
  ProductCategory,
  PromoCodeResult,
  RevenueSeriesPoint,
  TimeframeRange,
} from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 45000;
export const INSURED_SHIPPING_FEE = 1500;
export const TAX_RATE = 0.03;

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function validatePromoCode(
  rawCode: string,
  items: CartItem[],
): PromoCodeResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return {
      valid: false,
      code: '',
      discountAmount: 0,
      label: '',
      error: 'Enter a promo code to apply.',
    };
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  if (subtotal <= 0) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      label: '',
      error: 'Add an item to your bag before applying a code.',
    };
  }

  if (code === 'SOLID15') {
    const discountAmount = Math.round(subtotal * 0.15 * 100) / 100;
    return {
      valid: true,
      code,
      discountAmount,
      label: '15% off Atelier Offer',
    };
  }

  if (code === 'DIAMOND35') {
    const eligibleTotal = items
      .filter(
        (item) =>
          item.product.category === 'Ring Collection' ||
          item.product.category === 'Diamond',
      )
      .reduce((sum, item) => sum + item.product.price * item.quantity, 0);

    if (eligibleTotal <= 0) {
      return {
        valid: false,
        code,
        discountAmount: 0,
        label: '',
        error: 'DIAMOND35 applies to Ring Collection and Diamond pieces.',
      };
    }

    const discountAmount = Math.round(eligibleTotal * 0.35 * 100) / 100;
    return {
      valid: true,
      code,
      discountAmount,
      label: '35% off Diamond & Rings',
    };
  }

  if (code === 'PRIVATE10') {
    const discountAmount = Math.round(subtotal * 0.1 * 100) / 100;
    return {
      valid: true,
      code,
      discountAmount,
      label: '10% Private Client Privilege',
    };
  }

  return {
    valid: false,
    code,
    discountAmount: 0,
    label: '',
    error: `Promo code "${code}" is not recognized. Try SOLID15 or DIAMOND35.`,
  };
}

export function calculateCartTotals(
  items: CartItem[],
  promoCode?: string,
): CartTotals {
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  const promo = promoCode ? validatePromoCode(promoCode, items) : null;
  const discount = promo?.valid ? Math.min(promo.discountAmount, subtotal) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);

  const shipping =
    discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : INSURED_SHIPPING_FEE;

  const tax = Math.round(discountedSubtotal * TAX_RATE * 100) / 100;
  const total = Math.round((discountedSubtotal + shipping + tax) * 100) / 100;
  const freeShippingRemaining = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - discountedSubtotal,
  );

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discount,
    shipping,
    tax,
    total,
    freeShippingRemaining,
  };
}

export function luhnCheck(rawCardNumber: string): boolean {
  const digits = rawCardNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function detectCardBrand(
  rawCardNumber: string,
): 'Visa' | 'Mastercard' | 'Amex' | 'Card' {
  const digits = rawCardNumber.replace(/\D/g, '');
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Card';
}

export interface CheckoutFormInput {
  fullName: string;
  email: string;
  address: string;
  city: string;
  state?: string;
  postalCode: string;
  gateway: PaymentGateway;
  cardHolder?: string;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvc?: string;
  wireReference?: string;
}

export function validateCheckoutForm(
  input: CheckoutFormInput,
  nowDate = new Date('2026-12-06T12:00:00Z'),
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    errors.fullName = 'Enter the recipient full name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Enter a valid email address for receipt delivery.';
  }
  if (!input.address.trim() || input.address.trim().length < 5) {
    errors.address = 'Enter a complete insured delivery street address.';
  }
  if (!input.city.trim()) {
    errors.city = 'Enter the delivery city.';
  }
  if (!input.postalCode.trim() || input.postalCode.trim().length < 3) {
    errors.postalCode = 'Enter a valid 6-digit PIN or postal code.';
  }

  if (input.gateway === 'card') {
    if (!input.cardHolder?.trim()) {
      errors.cardHolder = 'Enter the name printed on the card.';
    }
    if (!luhnCheck(input.cardNumber ?? '')) {
      errors.cardNumber = 'Enter a valid card number.';
    }
    const expiryMatch = (input.cardExpiry ?? '')
      .trim()
      .match(/^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/);
    if (!expiryMatch) {
      errors.cardExpiry = 'Use MM/YY format.';
    } else {
      const month = Number(expiryMatch[1]);
      const year = 2000 + Number(expiryMatch[2]);
      const currentYear = nowDate.getUTCFullYear();
      const currentMonth = nowDate.getUTCMonth() + 1;
      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        errors.cardExpiry = 'Card expiration date is in the past.';
      }
    }
    const cvcDigits = (input.cardCvc ?? '').replace(/\D/g, '');
    if (cvcDigits.length < 3 || cvcDigits.length > 4) {
      errors.cardCvc = 'Enter a 3 or 4 digit security code.';
    }
  }

  if (input.gateway === 'wire_escrow') {
    if (!input.wireReference?.trim() || input.wireReference.trim().length < 4) {
      errors.wireReference = 'Enter your bank account holder or escrow reference.';
    }
  }

  return errors;
}

export interface ProductFilterOptions {
  category: ProductCategory | 'All';
  metal: MetalFinish | 'All';
  search: string;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'rating';
  onlyWishlist?: boolean;
  wishlistIds?: string[];
}

export function filterAndSortProducts(
  products: Product[],
  options: ProductFilterOptions,
): Product[] {
  const query = options.search.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (options.category !== 'All' && product.category !== options.category) {
      return false;
    }
    if (options.metal !== 'All' && product.metal !== options.metal) {
      return false;
    }
    if (
      options.onlyWishlist &&
      !(options.wishlistIds ?? []).includes(product.id)
    ) {
      return false;
    }
    if (query) {
      const haystack =
        `${product.name} ${product.category} ${product.metal} ${product.sku} ${product.description}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (options.sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
      break;
    case 'featured':
    default:
      sorted.sort(
        (a, b) =>
          Number(b.trending) - Number(a.trending) ||
          Number(b.featured) - Number(a.featured),
      );
      break;
  }

  return sorted;
}

export function filterCustomers(
  customers: Customer[],
  search: string,
  tier: CustomerTier | 'All',
): Customer[] {
  const q = search.trim().toLowerCase();
  return customers.filter((customer) => {
    if (tier !== 'All' && customer.tier !== tier) return false;
    if (!q) return true;
    const haystack =
      `${customer.name} ${customer.email} ${customer.city} ${customer.tier} ${customer.preferredMetal}`.toLowerCase();
    return haystack.includes(q);
  });
}

export const GATEWAY_LABELS: Record<PaymentGateway, string> = {
  razorpay_pending: 'Razorpay (Not Connected)',
  whatsapp_quote: 'WhatsApp Quotation',
  wire_escrow: 'Bank NEFT / Escrow',
  cod_salon: 'Salon Pickup / Insured COD',
  card: 'Credit / Debit Card',
  apple_pay: 'Apple Pay',
  paypal: 'PayPal',
};

export function computeAnalytics(
  orders: Order[],
  customers: Customer[],
  range: TimeframeRange,
  nowDate = new Date('2026-12-06T23:59:59Z'),
): AnalyticsSummary {
  const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
  const rangeDays: Record<TimeframeRange, number> = {
    '7D': 7,
    '30D': 30,
    '90D': 90,
    '12M': 365,
  };

  const cutoffMs = nowDate.getTime() - rangeDays[range] * 24 * 60 * 60 * 1000;
  const scopedOrders = activeOrders.filter(
    (order) => new Date(order.createdAt).getTime() >= cutoffMs,
  );
  const workingOrders = scopedOrders.length > 0 ? scopedOrders : activeOrders;

  const grossRevenue =
    Math.round(workingOrders.reduce((sum, o) => sum + o.total, 0) * 100) / 100;
  const completedOrders = workingOrders.length;
  const avgOrderValue =
    completedOrders > 0
      ? Math.round((grossRevenue / completedOrders) * 100) / 100
      : 0;
  const activeClients = customers.filter((c) => c.status !== 'Inactive').length;

  // Build deterministic time-series buckets matching selected timeframe
  const series: RevenueSeriesPoint[] = buildRevenueSeries(
    activeOrders,
    range,
    nowDate,
  );

  // Category breakdown
  const categoryMap = new Map<
    ProductCategory,
    { revenue: number; units: number }
  >();
  for (const order of workingOrders) {
    for (const item of order.items) {
      const current = categoryMap.get(item.category) ?? { revenue: 0, units: 0 };
      current.revenue += item.unitPrice * item.quantity;
      current.units += item.quantity;
      categoryMap.set(item.category, current);
    }
  }
  const totalItemRev = Array.from(categoryMap.values()).reduce(
    (sum, entry) => sum + entry.revenue,
    0,
  );
  const categoryBreakdown: CategoryMetric[] = Array.from(categoryMap.entries())
    .map(([category, data]) => ({
      category,
      revenue: Math.round(data.revenue * 100) / 100,
      units: data.units,
      share:
        totalItemRev > 0 ? Math.round((data.revenue / totalItemRev) * 100) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // Gateway breakdown
  const gatewayMap = new Map<
    PaymentGateway,
    { revenue: number; orders: number }
  >();
  for (const order of workingOrders) {
    const current = gatewayMap.get(order.paymentGateway) ?? {
      revenue: 0,
      orders: 0,
    };
    current.revenue += order.total;
    current.orders += 1;
    gatewayMap.set(order.paymentGateway, current);
  }
  const activeGateways: PaymentGateway[] = [
    'razorpay_pending',
    'whatsapp_quote',
    'wire_escrow',
    'cod_salon',
    'card',
    'apple_pay',
    'paypal',
  ];
  const gatewayBreakdown: GatewayMetric[] = activeGateways
    .filter((gw) => (gatewayMap.get(gw)?.orders ?? 0) > 0 || ['razorpay_pending', 'whatsapp_quote', 'wire_escrow', 'card'].includes(gw))
    .map((gateway) => {
      const data = gatewayMap.get(gateway) ?? { revenue: 0, orders: 0 };
      return {
        gateway,
        label: GATEWAY_LABELS[gateway],
        revenue: Math.round(data.revenue * 100) / 100,
        orders: data.orders,
        share:
          grossRevenue > 0
            ? Math.round((data.revenue / grossRevenue) * 100)
            : 0,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);

  const revenueGrowthPct =
    range === '7D' ? 14.2 : range === '30D' ? 18.6 : range === '90D' ? 24.1 : 31.8;

  return {
    grossRevenue,
    completedOrders,
    avgOrderValue,
    activeClients,
    revenueGrowthPct,
    series,
    categoryBreakdown,
    gatewayBreakdown,
  };
}

function buildRevenueSeries(
  orders: Order[],
  range: TimeframeRange,
  nowDate: Date,
): RevenueSeriesPoint[] {
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  if (range === '7D') {
    const points: RevenueSeriesPoint[] = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date(nowDate.getTime() - i * 86400000);
      const dayKey = day.toISOString().slice(0, 10);
      const dayOrders = orders.filter((o) => o.createdAt.slice(0, 10) === dayKey);
      const rev = dayOrders.reduce((s, o) => s + o.total, 0);
      points.push({
        label: `${monthNames[day.getUTCMonth()]} ${day.getUTCDate()}`,
        revenue: Math.round(rev),
        orders: dayOrders.length,
      });
    }
    return points;
  }

  if (range === '30D') {
    const buckets = [
      { label: 'Wk 1', startDaysAgo: 29, endDaysAgo: 23 },
      { label: 'Wk 2', startDaysAgo: 22, endDaysAgo: 16 },
      { label: 'Wk 3', startDaysAgo: 15, endDaysAgo: 9 },
      { label: 'Wk 4', startDaysAgo: 8, endDaysAgo: 0 },
    ];
    return buckets.map((b) => {
      const startMs = nowDate.getTime() - b.startDaysAgo * 86400000;
      const endMs = nowDate.getTime() - b.endDaysAgo * 86400000;
      const matching = orders.filter((o) => {
        const t = new Date(o.createdAt).getTime();
        return t >= startMs && t <= endMs;
      });
      return {
        label: b.label,
        revenue: Math.round(matching.reduce((s, o) => s + o.total, 0)),
        orders: matching.length,
      };
    });
  }

  const monthsCount = range === '90D' ? 3 : 6;
  const points: RevenueSeriesPoint[] = [];
  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(
      Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth() - i, 1),
    );
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth();
    const matching = orders.filter((o) => {
      const od = new Date(o.createdAt);
      return od.getUTCFullYear() === y && od.getUTCMonth() === m;
    });
    points.push({
      label: monthNames[m],
      revenue: Math.round(matching.reduce((s, o) => s + o.total, 0)),
      orders: matching.length,
    });
  }
  return points;
}

export function generateOrdersCsv(orders: Order[]): string {
  const escapeCell = (value: string | number): string => {
    const text = String(value);
    if (/[",\n]/.test(text)) {
      return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
  };

  const headers = [
    'Order ID',
    'Date',
    'Client Name',
    'Client Email',
    'Items',
    'Gateway',
    'Status',
    'Total INR',
  ];

  const rows = orders.map((order) => [
    order.id,
    order.createdAt.slice(0, 10),
    order.customerName,
    order.customerEmail,
    order.items.map((item) => `${item.name} x${item.quantity}`).join('; '),
    GATEWAY_LABELS[order.paymentGateway],
    order.status,
    order.total.toFixed(2),
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCell).join(','))
    .join('\n');
}

export type ProductCategory =
  | 'Ring Collection'
  | 'Ear Rings'
  | 'Diamond'
  | 'Necklace'
  | 'Bangles Collection';

export type MetalFinish = 'Platinum' | '18K Yellow Gold' | '18K Rose Gold';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  bannerLabel: string;
  price: number;
  compareAtPrice?: number;
  metal: MetalFinish;
  caratWeight: string;
  clarity: string;
  colorGrade: string;
  certification: string;
  stock: number;
  rating: number;
  reviewsCount: number;
  featured: boolean;
  trending: boolean;
  image: string;
  imageStyle?: 'default' | 'warm-gold' | 'rose-editorial';
  sizes: string[];
  description: string;
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  headline: string;
  description: string;
  ctaLabel: string;
  ctaAction: 'contact' | 'gallery';
  filterCategory?: ProductCategory;
  image: string;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selectedMetal: MetalFinish;
  selectedSize: string;
}

export type PaymentGateway =
  | 'razorpay_pending'
  | 'whatsapp_quote'
  | 'wire_escrow'
  | 'cod_salon'
  | 'card'
  | 'apple_pay'
  | 'paypal';

export type PaymentStatus =
  | 'Paid'
  | 'Pending Gateway'
  | 'WhatsApp Quote'
  | 'Pay on Delivery';

export type OrderStatus = 'Processing' | 'Insured Transit' | 'Delivered' | 'Cancelled';

export type DeliveryZone = 'current_city' | 'other_state';

export interface DeliveryEstimate {
  zone: DeliveryZone;
  zoneLabel: string;
  badgeText: string;
  carrier: string;
  etaWindow: string;
  originHub: string;
  destinationHub: string;
  destinationCity: string;
  destinationState: string;
  postalCode: string;
  shippingFee: number;
  isComplimentaryShipping: boolean;
  requiresAirTransit: boolean;
  notes: string;
}

export interface DeliveryCheckpoint {
  id: string;
  title: string;
  location: string;
  detail: string;
  timestamp: string;
  state: 'completed' | 'current' | 'upcoming' | 'cancelled';
}

export interface OrderTrackingDetails {
  orderId: string;
  trackingNumber: string;
  estimate: DeliveryEstimate;
  progressPct: number;
  currentStageTitle: string;
  checkpoints: DeliveryCheckpoint[];
}

export interface OrderItemSummary {
  productId: string;
  name: string;
  category: ProductCategory;
  metal: MetalFinish;
  size: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  createdAt: string; // ISO date string
  customerId: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  destinationCity?: string;
  destinationState?: string;
  postalCode?: string;
  deliveryZone?: DeliveryZone;
  trackingNumber?: string;
  paymentStatus?: PaymentStatus;
  items: OrderItemSummary[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  promoCode?: string;
  paymentGateway: PaymentGateway;
  paymentReference: string;
  status: OrderStatus;
}

export type CustomerTier = 'Private Client' | 'Collector' | 'Member';

export type CustomerStatus = 'Active' | 'VIP Invited' | 'Inactive';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  tier: CustomerTier;
  status: CustomerStatus;
  totalSpent: number;
  ordersCount: number;
  joinedAt: string;
  preferredMetal: MetalFinish;
  notes: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  interest: string;
  message: string;
  createdAt: string;
}

export interface PromoCodeResult {
  valid: boolean;
  code: string;
  discountAmount: number;
  label: string;
  error?: string;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  freeShippingRemaining: number;
}

export type TimeframeRange = '7D' | '30D' | '90D' | '12M';

export interface RevenueSeriesPoint {
  label: string;
  revenue: number;
  orders: number;
}

export interface CategoryMetric {
  category: ProductCategory;
  revenue: number;
  units: number;
  share: number;
}

export interface GatewayMetric {
  gateway: PaymentGateway;
  label: string;
  revenue: number;
  orders: number;
  share: number;
}

export interface AnalyticsSummary {
  grossRevenue: number;
  completedOrders: number;
  avgOrderValue: number;
  activeClients: number;
  revenueGrowthPct: number;
  series: RevenueSeriesPoint[];
  categoryBreakdown: CategoryMetric[];
  gatewayBreakdown: GatewayMetric[];
}

export type AppView = 'home' | 'gallery' | 'tracking' | 'dashboard';

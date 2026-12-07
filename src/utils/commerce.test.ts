import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  computeAnalytics,
  detectCardBrand,
  filterAndSortProducts,
  filterCustomers,
  formatCurrency,
  generateOrdersCsv,
  luhnCheck,
  validateCheckoutForm,
  validatePromoCode,
} from './commerce';
import {
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from '../data/seedData';
import { CartItem } from '../types/store';

const sampleCart: CartItem[] = [
  {
    id: 'line-1',
    product: INITIAL_PRODUCTS[0], // ₹3,25,000 Ring Collection
    quantity: 1,
    selectedMetal: 'Platinum',
    selectedSize: '6',
  },
  {
    id: 'line-2',
    product: INITIAL_PRODUCTS[1], // ₹1,82,000 Ear Rings
    quantity: 1,
    selectedMetal: 'Platinum',
    selectedSize: 'One Size',
  },
];

test('formatCurrency displays authentic Indian Rupees with en-IN grouping', () => {
  assert.equal(formatCurrency(325000), '₹3,25,000');
  assert.equal(formatCurrency(1565000), '₹15,65,000');
});

test('calculateCartTotals computes INR subtotal, complimentary shipping, 3% GST, and promo discount', () => {
  const base = calculateCartTotals(sampleCart);
  assert.equal(base.subtotal, 507000);
  assert.equal(base.discount, 0);
  assert.equal(base.shipping, 0);
  assert.equal(base.tax, 15210);
  assert.equal(base.total, 522210);

  const discounted = calculateCartTotals(sampleCart, 'SOLID15');
  assert.equal(discounted.discount, 76050);
  assert.equal(discounted.tax, 12928.5);
  assert.equal(discounted.total, 443878.5);
});

test('validatePromoCode enforces DIAMOND35 category eligibility', () => {
  const onlyEarrings: CartItem[] = [sampleCart[1]];
  const invalidRes = validatePromoCode('DIAMOND35', onlyEarrings);
  assert.equal(invalidRes.valid, false);

  const validRes = validatePromoCode('DIAMOND35', sampleCart);
  assert.equal(validRes.valid, true);
  assert.equal(validRes.discountAmount, 113750);
});

test('luhnCheck and detectCardBrand validate card numbers accurately', () => {
  assert.equal(luhnCheck('4242 4242 4242 4242'), true);
  assert.equal(luhnCheck('4242 4242 4242 4241'), false);
  assert.equal(detectCardBrand('4242 4242 4242 4242'), 'Visa');
  assert.equal(detectCardBrand('5555 5555 5555 4444'), 'Mastercard');
  assert.equal(detectCardBrand('3782 8224 6310 005'), 'Amex');
});

test('validateCheckoutForm catches empty/invalid inputs and accepts valid submissions', () => {
  const emptyErrors = validateCheckoutForm({
    fullName: '',
    email: 'invalid',
    address: '',
    city: '',
    postalCode: '',
    gateway: 'card',
    cardHolder: '',
    cardNumber: '1234',
    cardExpiry: '01/20',
    cardCvc: '1',
  });

  assert.ok(emptyErrors.fullName);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.cardNumber);
  assert.ok(emptyErrors.cardExpiry);
  assert.ok(emptyErrors.cardCvc);

  const okErrors = validateCheckoutForm({
    fullName: 'Ananya Kapoor',
    email: 'ananya@example.in',
    address: 'Altamount Road, Cumballa Hill',
    city: 'Mumbai',
    postalCode: '400026',
    gateway: 'card',
    cardHolder: 'Ananya Kapoor',
    cardNumber: '4242 4242 4242 4242',
    cardExpiry: '12/29',
    cardCvc: '424',
  });
  assert.deepEqual(okErrors, {});
});

test('filterAndSortProducts filters by category, metal, and sorts by price', () => {
  const rings = filterAndSortProducts(INITIAL_PRODUCTS, {
    category: 'Ring Collection',
    metal: 'All',
    search: '',
    sortBy: 'price-asc',
  });
  assert.equal(rings.length, 2);
  assert.ok(rings[0].price <= rings[1].price);

  const roseGold = filterAndSortProducts(INITIAL_PRODUCTS, {
    category: 'All',
    metal: '18K Rose Gold',
    search: '',
    sortBy: 'featured',
  });
  assert.equal(roseGold.length, 2);
});

test('filterCustomers filters by tier and search query', () => {
  const vip = filterCustomers(INITIAL_CUSTOMERS, '', 'Private Client');
  assert.equal(vip.length, 3);

  const searched = filterCustomers(INITIAL_CUSTOMERS, 'mumbai', 'All');
  assert.equal(searched.length, 1);
  assert.equal(searched[0].name, 'Ananya Kapoor');
});

test('computeAnalytics calculates INR revenue, AOV, and category/gateway splits', () => {
  const summary = computeAnalytics(INITIAL_ORDERS, INITIAL_CUSTOMERS, '12M');
  assert.equal(summary.completedOrders, INITIAL_ORDERS.length);
  assert.ok(summary.grossRevenue > 3000000);
  assert.ok(summary.categoryBreakdown.length >= 4);
  assert.ok(summary.gatewayBreakdown.length >= 4);
  assert.ok(summary.gatewayBreakdown.some((g) => g.gateway === 'razorpay_pending'));
  assert.ok(summary.gatewayBreakdown.some((g) => g.gateway === 'whatsapp_quote'));
  assert.equal(summary.series.length, 6);
});

test('validateCheckoutForm allows razorpay_pending and whatsapp_quote without card details', () => {
  const rzpErrors = validateCheckoutForm({
    fullName: 'Aarav Mehta',
    email: 'aarav@example.in',
    address: '14 Lavelle Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560001',
    gateway: 'razorpay_pending',
  });
  assert.deepEqual(rzpErrors, {});

  const waErrors = validateCheckoutForm({
    fullName: 'Aarav Mehta',
    email: 'aarav@example.in',
    address: '14 Altamount Road',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400026',
    gateway: 'whatsapp_quote',
  });
  assert.deepEqual(waErrors, {});
});

test('generateOrdersCsv outputs INR header and properly formatted order rows', () => {
  const csv = generateOrdersCsv(INITIAL_ORDERS.slice(0, 2));
  const lines = csv.split('\n');
  assert.equal(lines.length, 3);
  assert.match(lines[0], /Total INR$/);
  assert.match(lines[1], /^SJ-2026-1091/);
});

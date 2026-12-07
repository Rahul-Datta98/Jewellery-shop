import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from '../data/seedData.ts';
import {
  buildCartWhatsAppQuote,
  buildOrderTrackingDetails,
  buildProductWhatsAppQuote,
  classifyDeliveryZone,
  generateTrackingNumber,
} from './delivery.ts';
import { calculateCartTotals } from './commerce.ts';

test('classifyDeliveryZone detects current city Mumbai by city name and PIN code', () => {
  const mumbaiByPin = classifyDeliveryZone('Bandra West', 'Maharashtra', '400050', 325000);
  assert.equal(mumbaiByPin.zone, 'current_city');
  assert.equal(mumbaiByPin.requiresAirTransit, false);
  assert.equal(mumbaiByPin.isComplimentaryShipping, true);
  assert.match(mumbaiByPin.etaWindow, /24 Hours/i);

  const thaneLocal = classifyDeliveryZone('Thane', 'Maharashtra', '400601', 25000);
  assert.equal(thaneLocal.zone, 'current_city');
  assert.equal(thaneLocal.shippingFee, 1500);
});

test('classifyDeliveryZone classifies other Indian states and intercity Maharashtra accurately', () => {
  const bengaluru = classifyDeliveryZone('Bengaluru', 'Karnataka', '560001', 394000);
  assert.equal(bengaluru.zone, 'other_state');
  assert.equal(bengaluru.requiresAirTransit, true);
  assert.match(bengaluru.destinationHub, /Bengaluru/i);

  const delhi = classifyDeliveryZone('New Delhi', 'Delhi NCR', '110003', 670000);
  assert.equal(delhi.zone, 'other_state');
  assert.equal(delhi.requiresAirTransit, true);

  const pune = classifyDeliveryZone('Pune', 'Maharashtra', '411001', 252000);
  assert.equal(pune.zone, 'other_state');
  assert.equal(pune.requiresAirTransit, false);
});

test('buildOrderTrackingDetails produces 4 current-city checkpoints and 5 interstate checkpoints', () => {
  const mumbaiOrder = INITIAL_ORDERS[0]; // Mumbai, Insured Transit
  const mumbaiTracking = buildOrderTrackingDetails(mumbaiOrder);
  assert.equal(mumbaiTracking.estimate.zone, 'current_city');
  assert.equal(mumbaiTracking.checkpoints.length, 4);
  assert.equal(mumbaiTracking.checkpoints[2].state, 'current');
  assert.equal(generateTrackingNumber(mumbaiOrder.id, 'current_city'), 'SJ-MUM-1091');

  const delhiOrder = INITIAL_ORDERS[1]; // New Delhi, Delivered
  const delhiTracking = buildOrderTrackingDetails(delhiOrder);
  assert.equal(delhiTracking.estimate.zone, 'other_state');
  assert.equal(delhiTracking.checkpoints.length, 5);
  assert.equal(delhiTracking.progressPct, 100);
  assert.ok(delhiTracking.checkpoints.every((cp) => cp.state === 'completed'));
});

test('buildProductWhatsAppQuote generates valid wa.me URL with INR pricing and 3% GST', () => {
  const solitaire = INITIAL_PRODUCTS[0]; // ₹3,25,000
  const quote = buildProductWhatsAppQuote({
    product: solitaire,
    selectedMetal: 'Platinum',
    selectedSize: '6',
    destinationCity: 'Jaipur',
    destinationState: 'Rajasthan',
    postalCode: '302003',
  });

  assert.equal(quote.subtotal, 325000);
  assert.equal(quote.tax, 9750);
  assert.equal(quote.shipping, 0);
  assert.equal(quote.total, 334750);
  assert.ok(quote.whatsappUrl.startsWith('https://wa.me/919820155100?text='));
  assert.match(quote.message, /SJ-RNG-101/);
  assert.match(quote.message, /₹3,34,750/);
  assert.match(quote.message, /Rajasthan/);
});

test('buildCartWhatsAppQuote formats multi-item bag with promo discount in INR', () => {
  const items = [
    {
      id: 'line-1',
      product: INITIAL_PRODUCTS[0],
      quantity: 1,
      selectedMetal: 'Platinum' as const,
      selectedSize: '6',
    },
    {
      id: 'line-2',
      product: INITIAL_PRODUCTS[1],
      quantity: 1,
      selectedMetal: '18K Yellow Gold' as const,
      selectedSize: 'One Size',
    },
  ];
  const totals = calculateCartTotals(items, 'SOLID15');
  const quote = buildCartWhatsAppQuote({
    items,
    totals,
    promoCode: 'SOLID15',
    destinationCity: 'Mumbai',
    destinationState: 'Maharashtra',
    postalCode: '400026',
  });

  assert.ok(quote.whatsappUrl.startsWith('https://wa.me/919820155100?text='));
  assert.match(quote.message, /SOLID15/);
  assert.match(quote.message, /Aurelia Bypass Solitaire Ring/);
  assert.match(quote.message, /Coeur Filigree Diamond Studs/);
  assert.match(quote.message, /Current City/);
});

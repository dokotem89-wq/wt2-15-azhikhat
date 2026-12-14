const test = require('node:test');
const assert = require('node:assert');
const { calculateOrder } = require('../lib/calculator');

test('Typical: under 3km, no rush, no promo', () => {
  const res = calculateOrder({ subtotal: 5000, distance: 2, rushHour: 'no', tip: 10, promoCode: '' });
  assert.strictEqual(res.deliveryFee, 500);
  assert.strictEqual(res.discount, 0);
  assert.strictEqual(res.tip, 500);
  assert.strictEqual(res.total, 6000);
  assert.strictEqual(res.category, 'Normal');
});

test('Typical: over 3km, rush, promo', () => {
  const res = calculateOrder({ subtotal: 10000, distance: 5, rushHour: 'yes', tip: 0, promoCode: 'STUDENT10' });
  assert.strictEqual(res.deliveryFee, 1200);
  assert.strictEqual(res.discount, 1000);
  assert.strictEqual(res.total, 10200);
  assert.strictEqual(res.category, 'Student Promo');
});

test('Boundary: exactly 3km distance', () => {
  const res = calculateOrder({ subtotal: 1000, distance: 3, rushHour: 'no', tip: 0, promoCode: '' });
  assert.strictEqual(res.deliveryFee, 500);
});
test('Boundary: exactly 15000 subtotal (delivery still applies)', () => {
  const res = calculateOrder({ subtotal: 15000, distance: 2, rushHour: 'no', tip: 0, promoCode: '' });
  assert.strictEqual(res.deliveryFee, 500);
});

test('Boundary: 15001 subtotal (free delivery)', () => {
  const res = calculateOrder({ subtotal: 15001, distance: 10, rushHour: 'yes', tip: 0, promoCode: '' });
  assert.strictEqual(res.deliveryFee, 0);
  assert.strictEqual(res.category, 'Free Delivery');
});

test('Category: Rush hour applies correctly', () => {
  const res = calculateOrder({ subtotal: 2000, distance: 2, rushHour: 'yes', tip: 0, promoCode: '' });
  assert.strictEqual(res.deliveryFee, 750);
  assert.strictEqual(res.category, 'Rush Hour');
});
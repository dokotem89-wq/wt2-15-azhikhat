const test = require('node:test');
const assert = require('node:assert');
const { calculateOrder } = require('../lib/calculator');

test('Typical: under 3km, no rush, no promo', () => {
  const res = calculateOrder({ subtotal: 5000, distance: 2, rushHour: 'no', tip: 10, promoCode: '' });
  assert.strictEqual(res.total, 6000);
});
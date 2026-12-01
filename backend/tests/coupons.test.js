const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calculateCoupon } = require('../src/controllers/couponController');
const CartItem = require('../src/models/CartItem');
const Order = require('../src/models/Order');
const { createOrder } = require('../src/controllers/orderController');

test('demo coupons enforce minimums and caps without negative totals', () => {
  assert.match(calculateCoupon('nope', 5000).error, /Invalid/);
  assert.match(calculateCoupon('EXPIREDDEMO', 5000).error, /expired/);
  assert.match(calculateCoupon('SHOPAI10', 998).error, /Minimum/);
  assert.deepEqual(calculateCoupon(' shopai10 ', 1000), { code: 'SHOPAI10', subtotal: 1000, discount: 100, total: 900 });
  assert.equal(calculateCoupon('SHOPAI10', 10000).discount, 500);
  assert.equal(calculateCoupon('WELCOME20', 10000).discount, 800);
});

test('order calculation uses current server product prices and rejects supplied totals', async () => {
  const find = CartItem.find, create = Order.create;
  try {
    CartItem.find = () => ({ populate: async () => [{ _id: 'cart', updatedAt: new Date(), product: { _id: 'db', id: 'sku', subcategory: 'Sarees', name: 'Saree', price: 2000, discount: 0, rating: 4, image: '/x' }, quantity: 1 }] });
    let saved;
    Order.create = async value => (saved = { ...value, _id: 'order', createdAt: new Date() });
    const res = () => ({ code: 200, status(n) { this.code=n; return this; }, json(body) { this.body=body; return this; } });
    const base = { user: { userId: 'user' }, body: { address: {}, paymentMethod: 'upi', couponCode: 'WELCOME20' } };
    let result = res(); await createOrder(base, result);
    assert.equal(result.code, 201); assert.equal(saved.subtotal, 2000); assert.equal(saved.discount, 400); assert.equal(saved.total, 1600);
    result = res(); await createOrder({ ...base, body: { ...base.body, total: 1 } }, result); assert.equal(result.code, 400);
  } finally { CartItem.find=find; Order.create=create; }
});

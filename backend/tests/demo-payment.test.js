const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const CartItem = require('../src/models/CartItem');
const Order = require('../src/models/Order');
const { createOrder, processDemoPayment, getOrder } = require('../src/controllers/orderController');
const originals = { find: CartItem.find, deleteMany: CartItem.deleteMany, create: Order.create, findOne: Order.findOne, findOneAndUpdate: Order.findOneAndUpdate };
after(() => { CartItem.find = originals.find; CartItem.deleteMany = originals.deleteMany; Order.create = originals.create; Order.findOne = originals.findOne; Order.findOneAndUpdate = originals.findOneAndUpdate; });
const address = { fullName: 'Demo', email: 'demo@example.com', phone: '9876543210', address: 'Test', city: 'City', state: 'State', pincode: '123456' };
const response = () => ({ code: 200, status(n) { this.code = n; return this; }, json(body) { this.body = body; return this; } });
let saved; let cleared; let cleanupFails = false; let cleanupQuery;
CartItem.find = () => ({ populate: async () => [{ _id: 'cart-id', updatedAt: new Date('2026-01-01T00:00:00Z'), product: { _id: 'dbid', id: 'sku', subcategory: 'Sarees', name: 'Saree', price: 1000, discount: 0, rating: 4, image: '/images/saree.jpg' }, quantity: 1 }] });
CartItem.deleteMany = async (query) => { cleanupQuery = query; if (cleanupFails) throw new Error('database unavailable'); cleared = true; };
Order.create = async (order) => { saved = { ...order, _id: 'order-id', createdAt: new Date() }; return saved; };
Order.findOne = async (q) => q.user === saved?.user && q._id === saved?._id ? saved : null;
Order.findOneAndUpdate = async (q, update) => q.user === saved?.user && q.paymentStatus === saved?.paymentStatus ? (saved = { ...saved, ...update.$set }) : null;
test('demo payment metadata contains no card number or CVV; COD remains pending', async () => {
  for (const method of ['card', 'upi', 'netbanking', 'cod']) {
    cleared = false; const res = response();
    await createOrder({ user: { userId: 'user-a' }, body: { address, paymentMethod: method, ...(method === 'card' ? { cardLast4: '1111' } : {}) } }, res);
    assert.equal(res.code, 201); assert.equal(cleared, method === 'cod');
    assert.equal(saved.paymentStatus, 'Pending');
    assert.equal(saved.user, 'user-a');
    assert.equal(saved.cardLast4, method === 'card' ? '1111' : undefined);
    assert.equal(Boolean(saved.demoTransactionId), false);
    if (method !== 'cod') {
      const payment = response(); await processDemoPayment({ user: { userId: 'user-a' }, params: { id: 'order-id' }, body: {} }, payment);
      assert.equal(payment.code, 200); assert.equal(saved.paymentStatus, 'Paid'); assert.equal(cleared, true); assert.ok(saved.demoTransactionId); assert.ok(saved.paidAt);
    }
    assert.doesNotMatch(JSON.stringify(saved), /4111111111111111|"cvv"|"cardNumber"/i);
  }
});
test('failed demo card retains cart and cannot become paid', async () => {
  const res = response(); await createOrder({ user: { userId: 'user-a' }, body: { address, paymentMethod: 'card', cardLast4: '0002' } }, res);
  cleared = false; const payment = response(); await processDemoPayment({ user: { userId: 'user-a' }, params: { id: 'order-id' }, body: {} }, payment);
  assert.equal(saved.paymentStatus, 'Failed'); assert.equal(cleared, false);
  const retry = response(); await processDemoPayment({ user: { userId: 'user-a' }, params: { id: 'order-id' }, body: {} }, retry); assert.equal(retry.code, 409);
});
test('paid order recovers from cleanup failure without another payment or deleting a changed cart', async () => {
  await createOrder({ user: { userId: 'user-a' }, body: { address, paymentMethod: 'card', cardLast4: '1111' } }, response());
  cleared = false; cleanupFails = true;
  const first = response(); await processDemoPayment({ user: { userId: 'user-a' }, params: { id: 'order-id' }, body: {} }, first);
  assert.equal(first.code, 503); assert.equal(saved.paymentStatus, 'Paid'); assert.equal(cleared, false);
  assert.equal(first.body.order.paymentStatus, 'Paid'); const transaction = saved.demoTransactionId; const paidAt = saved.paidAt;
  cleanupFails = false; const retry = response(); await processDemoPayment({ user: { userId: 'user-a' }, params: { id: 'order-id' }, body: {} }, retry);
  assert.equal(retry.code, 200); assert.equal(cleared, true); assert.equal(saved.demoTransactionId, transaction); assert.equal(saved.paidAt, paidAt);
  assert.equal(cleanupQuery.user, 'user-a'); assert.equal(cleanupQuery.$or[0]._id, 'cart-id'); assert.equal(cleanupQuery.$or[0].quantity, 1); assert.ok(cleanupQuery.$or[0].updatedAt);
  const again = response(); await processDemoPayment({ user: { userId: 'user-a' }, params: { id: 'order-id' }, body: {} }, again);
  assert.equal(again.code, 200); assert.equal(saved.demoTransactionId, transaction);
});
test('legacy orders without a cart snapshot are never cleared blindly', async () => {
  await createOrder({ user: { userId: 'user-a' }, body: { address, paymentMethod: 'upi' } }, response());
  delete saved.items[0].cartItemId; cleared = false;
  const result = response(); await processDemoPayment({ user: { userId: 'user-a' }, params: { id: 'order-id' }, body: {} }, result);
  assert.equal(result.code, 503); assert.equal(saved.paymentStatus, 'Paid'); assert.equal(cleared, false);
});
test('another user cannot process an order and COD cannot be paid', async () => {
  await createOrder({ user: { userId: 'user-a' }, body: { address, paymentMethod: 'cod' } }, response());
  const other = response(); await processDemoPayment({ user: { userId: 'user-b' }, params: { id: 'order-id' }, body: {} }, other); assert.equal(other.code, 404);
  const cod = response(); await processDemoPayment({ user: { userId: 'user-a' }, params: { id: 'order-id' }, body: {} }, cod); assert.equal(cod.code, 409);
});
test('rejects raw payment fields and invalid last4 before touching cart', async () => {
  for (const data of [{ cardLast4: '4111111111111111' }, { cardLast4: '1111', cvv: '123' }, { cardLast4: '1111', cardNumber: '4111111111111111' }]) {
    cleared = false; const res = response();
    await createOrder({ user: { userId: 'user-a' }, body: { address, paymentMethod: 'card', ...data } }, res);
    assert.equal(res.code, 400); assert.equal(cleared, false);
  }
});
test('order detail lookup enforces JWT owner', async () => {
  let query; Order.findOne = async (q) => { query = q; return null; };
  const res = response(); await getOrder({ user: { userId: 'user-b' }, params: { id: 'order-id' } }, res);
  assert.equal(query.user, 'user-b'); assert.equal(res.code, 404);
});

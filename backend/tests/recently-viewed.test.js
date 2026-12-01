const { test } = require('node:test');
const assert = require('node:assert/strict');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const { recordView, getRecentlyViewed } = require('../src/controllers/recentlyViewedController');
const response = () => ({ code: 200, status(n) { this.code = n; return this; }, json(body) { this.body = body; return this; }, end() { return this; } });

test('recent views are user-scoped, ordered, bounded and skip deleted products', async () => {
  const originals = { findById: User.findById, update: User.findByIdAndUpdate, exists: Product.exists, find: Product.find };
  try {
    let update;
    Product.exists = async ({ id }) => id !== 'deleted';
    User.findByIdAndUpdate = async (id, pipeline) => { assert.equal(id, 'customer-a'); update = pipeline; return {}; };
    let res = response(); await recordView({ user: { userId: 'customer-a' }, params: { productId: 'sku-1' } }, res);
    assert.equal(res.code, 204); assert.equal(update[0].$set.recentlyViewed.$slice[1], 10);
    res = response(); await recordView({ user: { userId: 'customer-a' }, params: { productId: 'deleted' } }, res); assert.equal(res.code, 404);
    User.findById = (id) => ({ select: () => ({ lean: async () => { assert.equal(id, 'customer-a'); return { recentlyViewed: ['sku-2', 'deleted', 'sku-1'] }; } }) });
    Product.find = () => ({ lean: async () => [{ id: 'sku-1', stock: 0 }, { id: 'sku-2', stock: 1 }] });
    res = response(); await getRecentlyViewed({ user: { userId: 'customer-a' } }, res);
    assert.deepEqual(res.body.map(p => p.id), ['sku-2', 'sku-1']); assert.equal(res.body[1].stock, 0);
  } finally { User.findById = originals.findById; User.findByIdAndUpdate = originals.update; Product.exists = originals.exists; Product.find = originals.find; }
});

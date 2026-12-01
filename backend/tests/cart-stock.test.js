const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const Product = require('../src/models/Product');
const CartItem = require('../src/models/CartItem');
const { addToCart, updateCartItem } = require('../src/controllers/cartController');
const original = { product: Product.findOne, update: CartItem.findOneAndUpdate, find: CartItem.findOne };
after(() => { Product.findOne = original.product; CartItem.findOneAndUpdate = original.update; CartItem.findOne = original.find; });
const response = () => ({ code: 200, status(n) { this.code = n; return this; }, json(body) { this.body = body; return this; } });
const product = { _id: 'db-product', id: 'sku', stock: 2, subcategory: 'Sarees', name: 'Saree', price: 1000, discount: 0, rating: 4, image: '/images/saree.jpg' };
test('cart add rejects unavailable stock and limits the atomic increment', async () => {
  Product.findOne = async () => product;
  const rejected = response(); await addToCart({ user: { userId: 'owner' }, body: { productId: 'sku', quantity: 3 } }, rejected);
  assert.equal(rejected.code, 409);
  let filter;
  CartItem.findOneAndUpdate = (query) => { filter = query; return { populate: async () => ({ _id: 'cart-id', product, quantity: 2 }) }; };
  const accepted = response(); await addToCart({ user: { userId: 'owner' }, body: { productId: 'sku', quantity: 1 } }, accepted);
  assert.equal(accepted.code, 201); assert.equal(filter.user, 'owner'); assert.equal(filter.quantity.$lte, 1);
});
test('cart quantity update refuses amounts above stock', async () => {
  CartItem.findOne = () => ({ populate: async () => ({ product }) });
  const res = response(); await updateCartItem({ user: { userId: 'owner' }, params: { itemId: 'item' }, body: { quantity: 3 } }, res);
  assert.equal(res.code, 409);
});

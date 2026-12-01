const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const Product = require('../src/models/Product');
const { createCompleteLook } = require('../src/controllers/completeLookController');
const originalFind = Product.find;
const originalFindOne = Product.findOne;
const originalFetch = global.fetch;
after(() => { Product.find = originalFind; Product.findOne = originalFindOne; global.fetch = originalFetch; });
const product = (id, category, subcategory, ageRange = null, stock = 4) => ({ id, name: id, category, subcategory, audience: category === 'Baby & Kids' ? 'baby-toddler' : 'women', ageRange, price: 700, discount: 10, rating: 4.3, stock, size: ['One Size'], color: ['Red'], material: 'Cotton', occasion: ['Wedding'], tags: ['wedding'], image: `/images/${id}.jpg` });
const products = [product('saree', 'Sarees', 'Bridal Saree'), product('jewel', 'Jewellery', 'Bridal Jewellery'), product('heel', 'Footwear', 'Heels'), product('bag', 'Bags', 'Clutches'), product('makeup', 'Beauty', 'Makeup'), product('soldout', 'Jewellery', 'Earrings', null, 0), product('baby', 'Baby & Kids', 'Baby Clothing', '0-1'), product('bootie', 'Baby & Kids', 'Baby Footwear', '0-1'), product('older', 'Baby & Kids', 'Kids Footwear', '3-6'), product('blanket', 'Baby & Kids', 'Mother & Baby', '0-1')];
Product.findOne = ({ id }) => ({ lean: async () => products.find((p) => p.id === id) || null });
Product.find = () => ({ lean: async () => products });
global.fetch = async () => { throw new Error('Gemini unavailable'); };
const get = async (id) => { const res = { code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } }; await createCompleteLook({ params: { id } }, res); return res; };

test('saree matching uses in-stock real catalogue products and works without Gemini', async () => {
  const res = await get('saree');
  assert.equal(res.code, 200);
  assert.deepEqual(res.body.products.map((p) => p.id), ['jewel', 'heel', 'bag', 'makeup']);
  assert.ok(res.body.products.every((p) => p.stock > 0 && p.id !== 'soldout' && p.id !== 'saree'));
});
test('jewellery includes a matching saree without returning itself', async () => {
  const res = await get('jewel');
  assert.ok(res.body.products.some((p) => p.id === 'saree'));
  assert.ok(!res.body.products.some((p) => p.id === 'jewel'));
});
test('baby matches are restricted to overlapping age ranges', async () => {
  const res = await get('baby');
  assert.ok(res.body.products.some((p) => p.id === 'bootie'));
  assert.ok(!res.body.products.some((p) => p.id === 'older' || p.id === 'heel'));
});
test('unknown product ID cannot generate invented products', async () => {
  const res = await get('not-real');
  assert.equal(res.code, 404);
  assert.equal(res.body.products, undefined);
});

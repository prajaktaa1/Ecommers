const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const Product = require('../src/models/Product');
const { generateTryOn, decodePhoto, productImage } = require('../src/controllers/tryOnController');
const originalFind = Product.findOne;
const originalFetch = global.fetch;
const originalKey = process.env.GEMINI_API_KEY;
after(() => { Product.findOne = originalFind; global.fetch = originalFetch; if (originalKey === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = originalKey; });
const photo = `data:image/png;base64,${Buffer.from('89504e470d0a1a0a0000', 'hex').toString('base64')}`;
const response = () => ({ statusCode: 200, set() { return this; }, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } });
test('validates photo type, size and local image paths', async () => {
  assert.ok(decodePhoto(photo));
  assert.equal(decodePhoto('data:image/png;base64,SGVsbG8='), null);
  assert.equal(decodePhoto('data:image/svg+xml;base64,PHN2Zz4='), null);
  assert.equal(await productImage('/product-images/../../backend/.env'), null);
  assert.equal(await productImage('https://example.com/image.jpg'), null);
});
test('sends customer and real product images to provider and returns preview for the selected SKU', async () => {
  process.env.GEMINI_API_KEY = 'test-key';
  Product.findOne = () => ({ lean: async () => ({ id: 'real-sku', stock: 2, image: '/product-images/beauty/demo-foundation.png' }) });
  global.fetch = async (_url, request) => { const body = JSON.parse(request.body); assert.equal(body.store, false); assert.equal(body.input.filter((item) => item.type === 'image').length, 2); return { ok: true, json: async () => ({ output_image: { mime_type: 'image/png', data: photo.split(',')[1] } }) }; };
  const res = response(); await generateTryOn({ body: { productId: 'real-sku', photo, consent: true } }, res);
  assert.equal(res.statusCode, 200); assert.equal(res.body.productId, 'real-sku'); assert.equal(res.body.image, photo);
});
test('requires consent and handles provider failure without returning a fake preview', async () => {
  let res = response(); await generateTryOn({ body: { productId: 'real-sku', photo, consent: false } }, res); assert.equal(res.statusCode, 400);
  global.fetch = async () => ({ ok: false });
  res = response(); await generateTryOn({ body: { productId: 'real-sku', photo, consent: true } }, res); assert.equal(res.statusCode, 503); assert.equal(res.body.image, undefined);
  assert.equal(res.body.message, 'AI preview generation is temporarily unavailable on this environment.');
});

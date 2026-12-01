const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const Product = require('../src/models/Product');
const { createRecommendation } = require('../src/controllers/aiController');

const originalFind = Product.find;
const originalFetch = global.fetch;
const originalOpenAI = process.env.OPENAI_API_KEY;
const originalGemini = process.env.GEMINI_API_KEY;
process.env.OPENAI_API_KEY = 'test-provider-key';
delete process.env.GEMINI_API_KEY;
after(() => { Product.find = originalFind; global.fetch = originalFetch; if (originalOpenAI === undefined) delete process.env.OPENAI_API_KEY; else process.env.OPENAI_API_KEY = originalOpenAI; if (originalGemini === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = originalGemini; });

const product = (id, category, subcategory, price, stock = 5, ageRange = null, audience = 'women') => ({ id, name: `Catalogue ${id}`, category, subcategory, audience, ageRange, price, discount: 10, rating: 4.3, stock, size: ['One Size'], color: ['Red'], material: 'Cotton', occasion: ['Wedding'], tags: ['wedding'], image: `/images/${id}.jpg` });
const catalogue = [product('saree', 'Sarees', 'Banarasi Saree', 4000), product('jewellery', 'Jewellery', 'Necklaces', 2000), product('heels', 'Footwear', 'Heels', 1200), product('child3', 'Baby & Kids', 'Girls Dresses', 900, 4, '3-4', 'girls'), product('child8', 'Baby & Kids', 'Girls Dresses', 800, 4, '8-9', 'girls'), product('soldout', 'Sarees', 'Bridal Saree', 500, 0)];
let responseData;
let providerInstruction;
Product.find = (query) => { assert.deepEqual(query.stock, { $gt: 0 }); return { lean: async () => catalogue }; };
global.fetch = async (_url, options) => { providerInstruction = JSON.parse(options.body).input; return { ok: true, json: async () => ({ output: [{ content: [{ text: JSON.stringify(responseData) }] }] }) }; };
const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } });
const generate = async (prompt, recommended, completeTheLook = [], alternatives = []) => {
  responseData = { title: 'Look', reason: 'Selected', recommended, completeTheLook, alternatives };
  const res = response();
  await createRecommendation({ body: { prompt } }, res);
  return res;
};

test('wedding saree and jewellery match only existing products and use database data', async () => {
  const res = await generate('Banarasi saree with jewellery for wedding under ₹7000', [{ id: 'saree', name: 'fabricated', price: 1, reason: 'For the wedding' }, { id: 'jewellery', reason: 'Matches the saree' }], [{ id: 'heels', reason: 'Finishing touch' }]);
  assert.equal(res.code, 200);
  assert.deepEqual(res.body.recommendedProducts.map((item) => item.id), ['saree', 'jewellery']);
  assert.equal(res.body.recommendedProducts[0].name, 'Catalogue saree');
  assert.equal(res.body.totalPrice, 6000);
  assert.equal(res.body.budgetRemaining, 1000);
  assert.equal(res.body.budgetExceeded, false);
  assert.deepEqual(res.body.completeTheLook, []);
  assert.match(providerInstruction, /Banarasi saree/);
});

test('enforces budget on primary, alternatives and optional pairings', async () => {
  const res = await generate('Wedding look under ₹5,000', [{ id: 'saree' }, { id: 'jewellery' }], [{ id: 'heels' }], [{ productIds: ['jewellery', 'saree'], title: 'Alternative' }]);
  assert.equal(res.code, 200);
  assert.equal(res.body.totalPrice, 4000);
  assert.equal(res.body.budgetRemaining, 1000);
  assert.equal(res.body.alternatives[0].totalPrice, 2000);
  assert.equal(res.body.completeTheLook.length, 0);
});

test('child age filters the provider catalogue and selected items', async () => {
  const res = await generate('Baby girl outfit age 3 under ₹1500', [{ id: 'child3' }]);
  assert.equal(res.code, 200);
  assert.deepEqual(res.body.recommendedProducts.map((item) => item.id), ['child3']);
  assert.doesNotMatch(providerInstruction, /"id":"(?:child8|saree)"/);
  const wrongAge = await generate('Baby girl outfit age 3 under ₹1500', [{ id: 'child8' }]);
  assert.equal(wrongAge.code, 502);
});

test('excludes out-of-stock items and rejects invalid AI IDs in every output section', async () => {
  for (const [primary, addons, alternatives] of [[[{ id: 'soldout' }], [], []], [[{ id: 'saree' }], [{ id: 'not-real' }], []], [[{ id: 'saree' }], [], [{ productIds: ['not-real'] }]]]) {
    const res = await generate('Wedding look under ₹7000', primary, addons, alternatives);
    assert.equal(res.code, 502);
    assert.match(res.body.message, /invalid or unavailable product ID/);
  }
  assert.doesNotMatch(providerInstruction, /soldout/);
});

test('complete-the-look groups optional validated products by department', async () => {
  const res = await generate('Party saree with heels under ₹7000', [{ id: 'saree' }], [{ id: 'heels', reason: 'Match' }]);
  assert.equal(res.code, 200);
  assert.equal(res.body.completeTheLookGroups[0].title, 'Footwear');
  assert.equal(res.body.completeTheLookGroups[0].products[0].id, 'heels');
});

test('large catalogue is ranked and limited to 30 while retaining complementary categories', async () => {
  const large = Array.from({ length: 100 }, (_, i) => product(`saree-${i}`, 'Sarees', 'Banarasi Saree', 800 + i));
  large.push(...Array.from({ length: 20 }, (_, i) => product(`jewel-${i}`, 'Jewellery', 'Necklaces', 500 + i)));
  large.push(product('heels', 'Footwear', 'Heels', 1200), product('bag', 'Bags', 'Clutches', 500), product('beauty', 'Beauty', 'Makeup', 400), product('expensive', 'Sarees', 'Bridal Saree', 9000), product('soldout', 'Sarees', 'Bridal Saree', 500, 0));
  Product.find = (query) => { assert.deepEqual(query.price, { $lte: 5000 }); return { lean: async () => large }; };
  try {
    const res = await generate('Wedding Banarasi saree with jewellery under ₹5000', [{ id: 'saree-0' }, { id: 'jewel-0' }]);
    assert.equal(res.code, 200);
    const sent = JSON.parse(providerInstruction.split('Shortlisted catalogue: ')[1]);
    assert.ok(sent.length <= 30);
    for (const category of ['Sarees', 'Jewellery', 'Footwear', 'Bags', 'Beauty']) assert.ok(sent.some((p) => p.category === category), category);
    assert.ok(sent.every((p) => p.stock > 0 && p.price <= 5000));
    assert.ok(!sent.some((p) => p.id === 'soldout' || p.id === 'expensive'));
  } finally { Product.find = () => ({ lean: async () => catalogue }); }
});

test('Gemini retries 503 only once and returns eligible local matches', async () => {
  const mockFetch = global.fetch;
  delete process.env.OPENAI_API_KEY;
  process.env.GEMINI_API_KEY = 'test-provider-key';
  let calls = 0;
  global.fetch = async () => { calls++; return { ok: false, status: 503 }; };
  try {
    const res = await generate('Wedding look under ₹7000', [{ id: 'saree' }]);
    assert.equal(calls, 2);
    assert.equal(res.code, 200);
    assert.equal(res.body.provider, 'local-fallback');
    assert.equal(res.body.aiUnavailable, true);
    assert.ok(res.body.recommendedProducts.length);
    assert.ok(res.body.completeTheLook.length);
    assert.ok(res.body.totalPrice + res.body.completeTheLook.reduce((sum, p) => sum + p.price, 0) <= 7000);
    assert.ok([...res.body.recommendedProducts, ...res.body.completeTheLook, ...res.body.alternatives.flatMap((a) => a.products)].every((p) => catalogue.some((item) => item.id === p.id && item.stock > 0)));
    const baby = await generate('Baby girl outfit age 3 under 1500', []);
    assert.deepEqual(baby.body.recommendedProducts.map((p) => p.id), ['child3']);
    assert.ok(!JSON.stringify(baby.body).includes('child8'));
  } finally { global.fetch = mockFetch; process.env.OPENAI_API_KEY = 'test-provider-key'; delete process.env.GEMINI_API_KEY; }
});

test('Gemini retries a 429 once and accepts a successful retry', async () => {
  const mockFetch = global.fetch;
  delete process.env.OPENAI_API_KEY;
  process.env.GEMINI_API_KEY = 'test-provider-key';
  let calls = 0;
  global.fetch = async () => { calls++; return calls === 1 ? { ok: false, status: 429 } : { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify({ recommended: [{ id: 'saree' }], alternatives: [], completeTheLook: [] }) }] } }] }) }; };
  try {
    const res = await generate('Wedding look under ₹7000', [{ id: 'saree' }]);
    assert.equal(calls, 2);
    assert.equal(res.code, 200);
    assert.equal(res.body.recommendedProducts[0].id, 'saree');
    assert.equal(res.body.provider, 'gemini');
    assert.equal(res.body.aiUnavailable, false);
  } finally { global.fetch = mockFetch; process.env.OPENAI_API_KEY = 'test-provider-key'; delete process.env.GEMINI_API_KEY; }
});

test('local ranking prioritizes matching color, material and size', () => {
  const { shortlistProducts } = require('../src/controllers/recommendationCandidates');
  const generic = product('generic', 'Women', 'Kurtis', 800);
  const matching = { ...product('matching', 'Women', 'Kurtis', 800), color: ['Blue'], material: 'Silk', size: ['M'] };
  const ranked = shortlistProducts('blue silk kurti size M', [generic, matching], 2000);
  assert.equal(ranked[0].id, 'matching');
});

test('budgeted wedding look reserves room for catalogue pairings with or without Gemini', async () => {
  const mockFetch = global.fetch;
  const fixture = [product('expensive-base', 'Women', 'Sarees', 2899), product('affordable-base', 'Sarees', 'Sarees', 1800), product('earrings', 'Jewellery', 'Earrings', 500), product('shoes', 'Footwear', 'Heels', 600), product('out-of-stock', 'Bags', 'Clutches', 100, 0)];
  Product.find = () => ({ lean: async () => fixture });
  try {
    responseData = { recommended: [{ id: 'expensive-base', reason: 'Wedding pick' }], completeTheLook: [], alternatives: [] };
    const res = response();
    await createRecommendation({ body: { prompt: 'wedding saree under 3000' } }, res);
    assert.equal(res.code, 200);
    assert.equal(res.body.recommendedProducts[0].id, 'affordable-base');
    assert.ok(res.body.completeTheLook.length > 0);
    assert.ok(res.body.totalPrice + res.body.completeTheLook.reduce((sum, p) => sum + p.price, 0) <= 3000);
    assert.ok([...res.body.recommendedProducts, ...res.body.completeTheLook].every((p) => fixture.some((item) => item.id === p.id && item.stock > 0)));
    delete process.env.OPENAI_API_KEY;
    process.env.GEMINI_API_KEY = 'test-provider-key';
    global.fetch = async () => ({ ok: false, status: 503 });
    const fallback = response();
    await createRecommendation({ body: { prompt: 'wedding saree under 3000' } }, fallback);
    assert.equal(fallback.body.provider, 'local-fallback');
    assert.equal(fallback.body.recommendedProducts[0].id, 'affordable-base');
    assert.ok(fallback.body.completeTheLook.length > 0);
    assert.ok(fallback.body.totalPrice + fallback.body.completeTheLook.reduce((sum, p) => sum + p.price, 0) <= 3000);
    const single = response();
    await createRecommendation({ body: { prompt: 'saree under 3000' } }, single);
    assert.equal(single.body.recommendedProducts[0].id, 'expensive-base');
  } finally {
    Product.find = () => ({ lean: async () => catalogue });
    global.fetch = mockFetch;
    process.env.OPENAI_API_KEY = 'test-provider-key';
    delete process.env.GEMINI_API_KEY;
  }
});

test('explains when matching add-ons cannot fit', async () => {
  const res = await generate('Wedding look under 5000', [{ id: 'saree' }]);
  assert.match(res.body.notice, /add-ons exceed the remaining budget or are unavailable/i);
});

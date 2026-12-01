const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const catalogue = require('../src/seed/expanded-catalogue');
const footwear = require('../src/seed/footwear');
const { interpretSearch, matchSearch } = require('../src/controllers/productSearch');

test('expanded demo catalogue has two distinct SKUs per requested subcategory with local images', () => {
  const categories = ['Girls Western Dresses', 'Party Dresses', 'Casual Dresses', 'Frocks', 'Co-ord Sets', 'Lipstick', 'Foundation', 'Concealer', 'Blush', 'Highlighter', 'Eyeshadow', 'Eyeliner', 'Kajal', 'Mascara', 'Compact Powder', 'Makeup Kits', 'Makeup Brushes', 'Beauty Blenders', 'Hair Straightener', 'Hair Curler', 'Hair Dryer', 'Facial Steamer', 'Face Massager', 'Trimmer / Grooming Device', 'Beauty Devices'];
  assert.equal(new Set(catalogue.map((p) => p.id)).size, catalogue.length);
  for (const category of categories) assert.equal(catalogue.filter((p) => p.subcategory === category).length, 2, category);
  for (const product of catalogue) assert.ok(fs.existsSync(path.join(__dirname, '../../public', product.image)), product.image);
});
test('natural search includes new makeup and age-matched girls products and a budget black heel', () => {
  const search = (items, q) => items.filter((p) => matchSearch(p, interpretSearch(q)));
  assert.ok(search(catalogue, 'foundation under 1000').length);
  assert.ok(search(catalogue, 'baby girl dress age 4').length);
  assert.ok(search(footwear, 'black heels under ₹1500').length);
});

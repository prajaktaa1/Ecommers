const Product = require('../models/Product');
const { shortlistProducts } = require('./recommendationCandidates');
const { ageOverlaps } = require('./completeLookController');

const toCard = p => ({ id: p.id, name: p.name, category: p.subcategory, price: p.price, discount: p.discount, rating: p.rating, image: p.image, imageAlt: p.name, stock: p.stock });
async function buildOutfit(req, res) {
  try {
    const budget = req.query.budget === undefined || req.query.budget === '' ? null : Number(req.query.budget);
    if (budget !== null && (!Number.isFinite(budget) || budget <= 0)) return res.status(400).json({ message: 'Enter a valid budget.' });
    const base = await Product.findOne({ id: req.params.id }).lean();
    if (!base) return res.status(404).json({ message: 'Product not found.' });
    if (base.stock <= 0) return res.status(409).json({ message: 'This product is out of stock.' });
    if (budget !== null && base.price > budget) return res.status(400).json({ message: 'The selected product exceeds your budget.' });
    const products = (await Product.find({ stock: { $gt: 0 } }).lean()).filter(p => p.stock > 0 && p.id !== base.id);
    const child = base.category === 'Baby & Kids' || ['girls', 'baby-toddler'].includes(base.audience);
    const eligible = child ? products.filter(p => p.category === 'Baby & Kids' && ageOverlaps(base.ageRange, p.ageRange)) : products;
    const groups = child ? [
      ['Footwear', eligible.filter(p => /footwear/i.test(p.subcategory))],
      ['Clothing', eligible.filter(p => /clothing|dresses/i.test(p.subcategory))],
      ['Accessories', eligible.filter(p => /essentials|mother & baby/i.test(p.subcategory))]
    ] : [
      ['Jewellery', eligible.filter(p => p.category === 'Jewellery')],
      ['Footwear', eligible.filter(p => p.category === 'Footwear')],
      ['Bag', eligible.filter(p => p.category === 'Bags')],
      ['Makeup', eligible.filter(p => p.category === 'Beauty' && /makeup|lipstick/i.test(p.subcategory))]
    ];
    let remaining = budget === null ? Infinity : budget - base.price;
    const slots = [];
    for (const [label, items] of groups) {
      const ranked = shortlistProducts(`${base.name} ${label}`, items, null, 20);
      const selected = ranked.find(p => p.price <= remaining);
      if (!selected) continue;
      remaining -= selected.price;
      slots.push({ label, selectedId: selected.id, options: ranked.map(toCard) });
    }
    return res.json({ base: toCard(base), budget, slots, source: 'local catalogue ranking' });
  } catch { return res.status(500).json({ message: 'Unable to build an outfit.' }); }
}
module.exports = { buildOutfit };

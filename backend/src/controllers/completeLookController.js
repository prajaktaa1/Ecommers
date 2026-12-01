const Product = require('../models/Product');
const { shortlistProducts } = require('./recommendationCandidates');

const ageOverlaps = (left, right) => {
  if (!left || !right) return false;
  const a = String(left).match(/^(\d+)\s*-\s*(\d+)$/);
  const b = String(right).match(/^(\d+)\s*-\s*(\d+)$/);
  return !!a && !!b && Number(a[1]) <= Number(b[2]) && Number(b[1]) <= Number(a[2]);
};

const card = (p, reason) => ({ id: p.id, category: p.subcategory, name: p.name, price: p.price, discount: p.discount, originalPrice: p.discount ? Math.round(p.price / (1 - p.discount / 100)) : undefined, rating: p.rating, image: p.image, imageAlt: p.name, stock: p.stock, reason });

const createCompleteLook = async (req, res) => {
  try {
    const base = await Product.findOne({ id: req.params.id }).lean();
    if (!base) return res.status(404).json({ message: 'Product not found.' });
    const available = (await Product.find({ stock: { $gt: 0 } }).lean()).filter((p) => p.stock > 0 && p.id !== base.id);
    const isChild = base.category === 'Baby & Kids' || ['girls', 'baby-toddler'].includes(base.audience);
    const bridal = /bridal|wedding/i.test([base.name, base.subcategory, ...(base.occasion || [])].join(' '));
    let groups;
    if (isChild) {
      const compatible = available.filter((p) => p.category === 'Baby & Kids' && ageOverlaps(base.ageRange, p.ageRange));
      groups = [
        ['Baby footwear for a coordinated outfit', 'baby footwear', compatible.filter((p) => /footwear/i.test(p.subcategory))],
        ['A coordinating clothing piece', 'baby clothing', compatible.filter((p) => /clothing|dresses/i.test(p.subcategory))],
        ['A practical accessory for the same age range', 'baby', compatible.filter((p) => /essentials|mother & baby/i.test(p.subcategory))]
      ];
    } else {
      const jewellery = available.filter((p) => p.category === 'Jewellery');
      groups = [
        ['Jewellery to complement your selection', bridal ? 'bridal wedding jewellery' : 'jewellery', jewellery],
        ['Footwear to finish the look', bridal ? 'wedding heels footwear' : 'footwear', available.filter((p) => p.category === 'Footwear')],
        ['A bag to complete the outfit', bridal ? 'clutch bag party' : 'bag', available.filter((p) => p.category === 'Bags')],
        ['A beauty finishing touch', 'makeup beauty', available.filter((p) => p.category === 'Beauty' && /makeup|lipstick|fragrance/i.test(p.subcategory))]
      ];
      if (base.category === 'Jewellery' || (base.category === 'Beauty' && /lipstick/i.test(`${base.name} ${base.subcategory}`))) groups.unshift(['An outfit to complement your selection', bridal ? 'wedding saree' : 'saree dress', available.filter((p) => p.category === 'Sarees' || (p.category === 'Women' && /dress|western/i.test(`${p.subcategory} ${p.name}`)))]);
    }
    const selected = [];
    const seen = new Set();
    for (const [reason, query, items] of groups) {
      const ranked = shortlistProducts(query, items, null);
      const pick = ranked.find((p) => !seen.has(p.id));
      if (pick) { seen.add(pick.id); selected.push(card(pick, reason)); }
      if (selected.length === 5) break;
    }
    return res.json({ products: selected, source: 'catalogue' });
  } catch (_error) {
    return res.status(500).json({ message: 'Unable to find matching products right now.' });
  }
};

module.exports = { createCompleteLook, ageOverlaps };

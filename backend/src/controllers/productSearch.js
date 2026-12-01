const Product = require('../models/Product');

const rules = [
  { category: 'Baby & Kids', subcategory: 'Girls Dresses', pattern: /\b(?:baby\s+)?girls?\s+(?:dresses|dress|outfits?|clothes)\b/i },
  { category: 'Jewellery', subcategory: 'Bridal Jewellery', pattern: /\bbridal\s+jewell?ery\b/i },
  { category: 'Sarees', subcategory: 'Banarasi Saree', pattern: /\bbanarasi(?:\s+sarees?)?\b/i },
  { category: 'Beauty', subcategory: 'Skincare', pattern: /\bskin\s*care\b/i },
  { category: 'Footwear', subcategory: 'Heels', pattern: /\bheels?\b/i },
  { category: 'Footwear', subcategory: 'Sandals', pattern: /\bsandals?\b/i },
  { category: 'Bags', subcategory: 'Clutches', pattern: /\bclutch(?:es)?\b/i },
  { category: 'Beauty', subcategory: 'Makeup', pattern: /\bmakeup\b/i },
  { category: 'Sarees', pattern: /\bsarees?\b/i },
  { category: 'Jewellery', pattern: /\b(?:jewellery|jewelry)\b/i },
  { category: 'Baby & Kids', pattern: /\b(?:baby|babies|kids?|children)\b/i },
  { category: 'Footwear', pattern: /\b(?:footwear|shoes?)\b/i },
  { category: 'Bags', pattern: /\b(?:bags?|handbags?)\b/i },
  { category: 'Beauty', pattern: /\bbeauty\b/i },
  { category: 'Women', subcategory: 'Kurtis', pattern: /\bkurtis?\b/i }
];
const stop = new Set(['a', 'an', 'the', 'for', 'with', 'matching', 'match', 'show', 'find', 'me', 'please', 'want', 'need', 'looking', 'and', 'of', 'at', 'least', 'more', 'off', 'stars', 'star', 'rated', 'rating', 'above', 'minimum', 'up', 'to', 'baby', 'girl', 'girls', 'boy', 'boys']);

function interpretSearch(query) {
  let text = query.toLowerCase().trim();
  const result = { query, category: null, subcategory: null, budget: null, color: null, material: null, occasion: null, age: null, rating: null, discount: null, keywords: [] };
  const consume = (regex, apply) => { const match = text.match(regex); if (match) { apply(match); text = text.replace(match[0], ' '); } };
  consume(/(?:under|below|within|up to|budget(?:\s+of)?)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*(k\b)?/i, (m) => { result.budget = Number(m[1].replace(/,/g, '')) * (m[2] ? 1000 : 1); });
  consume(/\bage\s*(?:of\s*)?(\d{1,2})\b|\b(\d{1,2})\s*(?:years?\s*old|year[- ]old)\b/i, (m) => { result.age = Number(m[1] || m[2]); });
  consume(/\b(?:rating\s*(?:of|above|at least)?\s*)?(\d(?:\.\d)?)\s*(?:\+\s*)?(?:stars?|rating|rated)\b|\b(?:rating|rated)\s*(?:above|at least)?\s*(\d(?:\.\d)?)\s*\+?/i, (m) => { result.rating = Number(m[1] || m[2]); });
  consume(/\b(\d{1,2})\s*%(?:\s*(?:off|discount))?(?=\s|$)|\b(?:discount|off)\s*(?:of|above|at least)?\s*(\d{1,2})\s*%?/i, (m) => { result.discount = Number(m[1] || m[2]); });
  consume(/\b(black|white|blue|red|pink|green|gold|silver|rose|cream|beige|maroon|burgundy|navy|purple|yellow|brown|ivory|tan|grey|gray|lavender|coral|teal)\b/i, (m) => { result.color = m[1]; });
  consume(/\b(cotton|silk|organza|georgette|chiffon|leather|linen|velvet|satin|canvas)\b/i, (m) => { result.material = m[1]; });
  consume(/\b(wedding|bridal|party|office|work|daily|everyday|festive)\b/i, (m) => { result.occasion = ({ bridal: 'wedding', office: 'work', daily: 'everyday' })[m[1]] || m[1]; });
  // A matching add-on is an optional styling request, not a constraint on the primary item.
  text = text.replace(/\bwith\s+(?:matching\s+)?(?:clutch(?:es)?|jewell?ery|heels?|bags?|footwear)\b/gi, ' ');
  for (const rule of rules) { if (rule.pattern.test(text)) { result.category = rule.category; result.subcategory = rule.subcategory || null; text = text.replace(rule.pattern, ' '); break; } }
  result.keywords = (text.match(/[a-z0-9]+/g) || []).filter((word) => !stop.has(word));
  return result;
}

function matchSearch(product, intent) {
  if (!(product.stock > 0)) return false;
  const cat = (product.category || '').toLowerCase(); const sub = (product.subcategory || '').toLowerCase();
  const search = [product.name, product.category, product.subcategory, product.material, ...(product.tags || [])].join(' ').toLowerCase();
  if (intent.category && cat !== intent.category.toLowerCase() && !(intent.category === 'Sarees' && sub === 'sarees')) return false;
  if (intent.subcategory && sub !== intent.subcategory.toLowerCase() && !search.includes(intent.subcategory.toLowerCase())) return false;
  if (intent.budget !== null && product.price > intent.budget) return false;
  if (intent.color && !(product.color || []).some((value) => value.toLowerCase().includes(intent.color))) return false;
  if (intent.material && !(product.material || '').toLowerCase().includes(intent.material)) return false;
  if (intent.occasion && ![...(product.occasion || []), ...(product.tags || []), product.subcategory, product.name].some((value) => String(value).toLowerCase().includes(intent.occasion))) return false;
  if (intent.age !== null) { const range = String(product.ageRange || '').match(/^(\d+)\s*-\s*(\d+)$/); if (!range || intent.age < Number(range[1]) || intent.age > Number(range[2])) return false; }
  if (intent.rating !== null && product.rating < intent.rating) return false;
  if (intent.discount !== null && product.discount < intent.discount) return false;
  return intent.keywords.every((word) => search.includes(word) || (word.endsWith('s') && search.includes(word.slice(0, -1))));
}

async function searchProducts(req, res) {
  const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!query || query.length > 200) return res.status(400).json({ message: 'Search must be between 1 and 200 characters.' });
  try {
    const intent = interpretSearch(query);
    const products = await Product.find({ stock: { $gt: 0 } }).sort({ createdAt: 1 }).lean();
    return res.json({ query, intent, products: products.filter((product) => matchSearch(product, intent)) });
  } catch (_error) { return res.status(500).json({ message: 'Unable to search products right now.' }); }
}

module.exports = { interpretSearch, matchSearch, searchProducts };

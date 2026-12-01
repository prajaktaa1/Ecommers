// Local relevance ranking; all candidates originate from the in-stock MongoDB query.
const families = [
  { key: 'sarees', words: /\b(sarees?|banarasi|organza|georgette|chiffon|drapes?)\b/i, match: (p) => /saree/i.test(`${p.category} ${p.subcategory} ${p.name}`) },
  { key: 'jewellery', words: /\b(jewellery|jewelry|earrings?|necklaces?|bangles?|rings?)\b/i, match: (p) => /jewell?ery|jewelry/i.test(p.category) },
  { key: 'footwear', words: /\b(footwear|shoes?|heels?|sandals?|flats?|juttis?|sneakers?|boots?)\b/i, match: (p) => /footwear/i.test(p.category) },
  { key: 'bags', words: /\b(bags?|handbags?|clutches?|purses?|totes?)\b/i, match: (p) => /bags/i.test(p.category) },
  { key: 'beauty', words: /\b(beauty|makeup|lipsticks?|skincare|fragrance|perfumes?)\b/i, match: (p) => /beauty/i.test(p.category) },
  { key: 'kids', words: /\b(baby|babies|infant|toddler|child|children|kids?|girls?|boys?)\b/i, match: (p) => p.category === 'Baby & Kids' || ['girls', 'baby-toddler'].includes(p.audience) },
  { key: 'clothing', words: /\b(kurtis?|dress(?:es)?|western|office|workwear)\b/i, match: (p) => p.category === 'Women' && !/saree/i.test(p.subcategory) }
];
const stop = new Set(['with', 'under', 'below', 'within', 'budget', 'need', 'look', 'outfit', 'complete', 'please', 'shop', 'some', 'for', 'and', 'the', 'wear', 'women', 'girl', 'baby', 'kids', 'age', 'size']);
const termsFor = (text) => (text.toLowerCase().match(/[a-z]+/g) || []).filter((word) => word.length > 2 && !stop.has(word));

function shortlistProducts(prompt, products, budget, limit = 30) {
  const text = prompt.toLowerCase();
  const requested = families.filter((family) => family.words.test(text));
  const kidsIntent = requested.some((family) => family.key === 'kids');
  const lookIntent = /\b(look|outfit|matching|match|complete|pair|wedding|bridal|party)\b/i.test(text);
  let allowed = kidsIntent ? families.filter((f) => f.key === 'kids') : requested.filter((f) => f.key !== 'kids');
  if (!kidsIntent && lookIntent) allowed = families.filter((f) => ['sarees', 'jewellery', 'footwear', 'bags', 'beauty', ...(requested.some((r) => r.key === 'clothing') ? ['clothing'] : [])].includes(f.key));
  if (!allowed.length && !kidsIntent && /\b(women|woman|ladies)\b/i.test(text)) allowed = families.filter((f) => f.key !== 'kids');
  const words = termsFor(text);
  const size = text.match(/\bsize\s*[:\-]?\s*(xxl|xl|xs|[sml]|\d{1,2})\b/i)?.[1];
  const eligible = products.filter((p) => p.stock > 0 && (budget === null || p.price <= budget) && (!allowed.length || allowed.some((f) => f.match(p))));
  const ranked = eligible.map((p, index) => {
    const fields = [p.name, p.category, p.subcategory, p.material, ...(p.color || []), ...(p.size || []), ...(p.occasion || []), ...(p.tags || [])].join(' ').toLowerCase();
    let score = requested.reduce((value, family) => value + (family.match(p) ? 15 : 0), 0);
    for (const word of words) if (fields.includes(word) || (word.endsWith('s') && fields.includes(word.slice(0, -1)))) score += 4;
    if (size && (p.size || []).some((value) => value.toLowerCase() === size.toLowerCase())) score += 10;
    if (/\b(wedding|bridal)\b/i.test(text) && /wedding|bridal|festive/i.test(fields)) score += 8;
    if (/\bparty\b/i.test(text) && /party|celebration/i.test(fields)) score += 8;
    if (/\b(office|work)\b/i.test(text) && /work|office/i.test(fields)) score += 8;
    if (/\b(daily|everyday)\b/i.test(text) && /everyday|daily/i.test(fields)) score += 8;
    return { product: p, score, index };
  }).sort((a, b) => b.score - a.score || a.index - b.index);
  const selected = [];
  const used = new Set();
  const take = (items, max) => { let count = 0; for (const item of items) { if (count >= max || selected.length >= limit) break; if (!used.has(item.product.id)) { selected.push(item.product); used.add(item.product.id); count++; } } };
  // Reserve slots for each explicit category and for complementary categories in look requests.
  for (const family of requested) if (!kidsIntent || family.key === 'kids') take(ranked.filter((item) => family.match(item.product)), 5);
  if (!kidsIntent && lookIntent) for (const family of allowed) take(ranked.filter((item) => family.match(item.product)), requested.some((r) => r.key === family.key) ? 0 : 3);
  take(ranked, limit);
  return selected;
}

module.exports = { shortlistProducts };

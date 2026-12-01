// Prices, sizes, materials, stock and ratings are illustrative demo catalogue values.
const rows = [
  ['heels', 'Heels', 'Black Ankle Strap Block Heels', 'Black', 'Synthetic upper', 'Block heel', 'Party', 1599, 15, 4.3],
  ['heels', 'Heels', 'Blush Pointed Block Heel Pumps', 'Blush', 'Synthetic upper', 'Low block heel', 'Work', 1499, 12, 4.2],
  ['flats', 'Flats', 'Beige Rounded Ballet Flats', 'Beige', 'Synthetic upper', 'Flat sole', 'Everyday', 799, 10, 4.2],
  ['flats', 'Flats', 'Black Pointed Ballet Flats', 'Black', 'Synthetic upper', 'Flat sole', 'Work', 899, 12, 4.3],
  ['sandals', 'Sandals', 'Tan Strappy Flat Sandals', 'Tan', 'Synthetic upper', 'Flat sole', 'Everyday', 699, 10, 4.1],
  ['sandals', 'Sandals', 'Cream Buckle Flat Sandals', 'Cream', 'Synthetic upper', 'Flat sole', 'Everyday', 749, 10, 4.2],
  ['sneakers', 'Sneakers', 'White Casual Low Top Sneakers', 'White', 'Synthetic upper', 'Flat sole', 'Everyday', 1299, 15, 4.3],
  ['sneakers', 'Sneakers', 'Blush Casual Low Top Sneakers', 'Blush', 'Synthetic upper', 'Flat sole', 'Everyday', 1399, 15, 4.4],
  ['ethnic-footwear', 'Ethnic Footwear', 'Gold Embroidered Jutti Flats', 'Gold', 'Textile upper', 'Flat sole', 'Festive', 999, 12, 4.3],
  ['ethnic-footwear', 'Ethnic Footwear', 'Maroon Embroidered Jutti Flats', 'Maroon', 'Textile upper', 'Flat sole', 'Wedding', 1099, 12, 4.4],
  ['slippers', 'Slippers', 'Blush Open Toe Slides', 'Blush', 'Synthetic upper', 'Flat sole', 'Everyday', 499, 10, 4.1],
  ['slippers', 'Slippers', 'Beige Open Toe Slides', 'Beige', 'Synthetic upper', 'Flat sole', 'Everyday', 549, 10, 4.2],
  ['boots', 'Boots', 'Black Low Heel Ankle Boots', 'Black', 'Synthetic upper', 'Low block heel', 'Everyday', 1899, 15, 4.3],
  ['boots', 'Boots', 'Brown Low Heel Ankle Boots', 'Brown', 'Synthetic upper', 'Low block heel', 'Everyday', 1999, 15, 4.4],
  ['sports-shoes', 'Sports Shoes', 'Grey Lace Up Running Shoes', 'Grey', 'Textile upper', 'Cushioned sole', 'Sports', 1699, 15, 4.3],
  ['sports-shoes', 'Sports Shoes', 'Navy Lace Up Running Shoes', 'Navy', 'Textile upper', 'Cushioned sole', 'Sports', 1799, 15, 4.4]
];
const count = {};
const products = rows.map(([slug, subcategory, name, color, material, sole, occasion, price, discount, rating]) => {
  const index = count[slug] = (count[slug] || 0) + 1;
  const image = `/product-images/footwear/${slug}-${index}.webp`;
  return { id: `demo-footwear-${slug}-${index}`, name: `Demo ${name}`, category: 'Footwear', subcategory, audience: 'women', ageRange: null, price, discount, size: ['36', '37', '38', '39', '40'], color: [color], material, occasion: [occasion], description: `Demo ${name}. ${sole}. Catalogue details, availability, price and rating are illustrative only.`, tags: ['footwear', ...subcategory.toLowerCase().split(' '), ...name.toLowerCase().split(' '), sole.toLowerCase()], stock: 10 + index, rating, image, images: [image] };
});
products.push({ id: 'demo-footwear-black-budget-heels', name: 'Demo Black Everyday Block Heel Sandals', category: 'Footwear', subcategory: 'Heels', audience: 'women', ageRange: null, price: 1299, discount: 10, size: ['36', '37', '38', '39', '40'], color: ['Black'], material: 'Synthetic upper', occasion: ['Everyday', 'Party'], description: 'Demo black block heel sandals. Price, availability and rating are illustrative.', tags: ['footwear', 'black', 'heels', 'sandals', 'block heel'], stock: 12, rating: 4.3, image: '/product-images/footwear/demo-budget-black-heels.png', images: ['/product-images/footwear/demo-budget-black-heels.png'] });
module.exports = products;

// Illustrative catalogue items: all prices, stock, dimensions and ratings are demo values.
const rows = [
  ['handbags', 'Handbags', 'Burgundy Structured Handbag', 'Burgundy', '28 x 20 x 11 cm', 'Magnetic flap', 'Everyday', 1499, 15, 4.3],
  ['handbags', 'Handbags', 'Tan Structured Handbag', 'Tan', '28 x 20 x 11 cm', 'Magnetic flap', 'Work', 1599, 15, 4.4],
  ['sling-bags', 'Sling Bags', 'Blush Crossbody Sling Bag', 'Blush', '22 x 16 x 8 cm', 'Zip', 'Everyday', 899, 12, 4.2],
  ['sling-bags', 'Sling Bags', 'Black Crossbody Sling Bag', 'Black', '22 x 16 x 8 cm', 'Zip', 'Everyday', 949, 12, 4.3],
  ['tote-bags', 'Tote Bags', 'Cream Everyday Tote Bag', 'Cream', '38 x 30 x 13 cm', 'Zip', 'Work', 1299, 15, 4.2],
  ['tote-bags', 'Tote Bags', 'Brown Everyday Tote Bag', 'Brown', '38 x 30 x 13 cm', 'Zip', 'Work', 1399, 15, 4.4],
  ['shoulder-bags', 'Shoulder Bags', 'Ivory Curved Shoulder Bag', 'Ivory', '26 x 16 x 8 cm', 'Zip', 'Everyday', 1099, 12, 4.3],
  ['shoulder-bags', 'Shoulder Bags', 'Black Crescent Shoulder Bag', 'Black', '26 x 16 x 8 cm', 'Zip', 'Party', 1199, 12, 4.4],
  ['clutches', 'Clutches', 'Gold Evening Clutch', 'Gold', '20 x 11 x 5 cm', 'Clasp', 'Party', 799, 10, 4.2],
  ['clutches', 'Clutches', 'Burgundy Evening Clutch', 'Burgundy', '20 x 11 x 5 cm', 'Clasp', 'Party', 849, 10, 4.3],
  ['backpacks', 'Backpacks', 'Beige Compact Backpack', 'Beige', '28 x 34 x 13 cm', 'Zip', 'Everyday', 1399, 15, 4.3],
  ['backpacks', 'Backpacks', 'Black Compact Backpack', 'Black', '28 x 34 x 13 cm', 'Zip', 'Travel', 1499, 15, 4.4],
  ['wallets', 'Wallets', 'Rose Bi-fold Wallet', 'Rose', '12 x 10 x 3 cm', 'Fold', 'Everyday', 499, 10, 4.1],
  ['wallets', 'Wallets', 'Brown Zip-around Wallet', 'Brown', '19 x 10 x 3 cm', 'Zip', 'Everyday', 599, 10, 4.2],
  ['laptop-bags', 'Laptop Bags', 'Black Laptop Briefcase Bag', 'Black', '40 x 30 x 7 cm', 'Zip', 'Work', 1799, 15, 4.3],
  ['laptop-bags', 'Laptop Bags', 'Taupe Laptop Briefcase Bag', 'Taupe', '40 x 30 x 7 cm', 'Zip', 'Work', 1899, 15, 4.4]
];
const count = {};
module.exports = rows.map(([slug, subcategory, name, color, size, closure, occasion, price, discount, rating]) => {
  const index = count[slug] = (count[slug] || 0) + 1;
  const image = `/product-images/bags/${slug}-${index}.webp`;
  return { id: `demo-bags-${slug}-${index}`, name: `Demo ${name}`, category: 'Bags', subcategory, audience: 'women', ageRange: null, price, discount, size: [size], color: [color], material: 'Synthetic material', occasion: [occasion], description: `Demo ${name}. ${closure} closure. Dimensions and catalogue details are illustrative only.`, tags: ['bags', ...subcategory.toLowerCase().split(' '), ...name.toLowerCase().split(' '), closure.toLowerCase()], stock: 10 + index, rating, image, images: [image] };
});

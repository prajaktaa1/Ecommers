// Demo products: attributes, prices, availability and ratings are illustrative only.
const rows = [
  ['skincare', 'Skincare', 'Demo Daily Moisturizer Cream', '50 ml', 'Cream', 'White', 'Normal skin', 599, 10, 4.2],
  ['skincare', 'Skincare', 'Demo Skincare Serum', '30 ml', 'Serum', 'Clear', 'Normal skin', 799, 12, 4.3],
  ['makeup', 'Makeup', 'Demo Rose Lipstick', '4 g', 'Lipstick', 'Rose', 'Rose shade', 499, 10, 4.3],
  ['makeup', 'Makeup', 'Demo Coral Powder Blush', '8 g', 'Pressed powder', 'Coral', 'Coral shade', 549, 12, 4.2],
  ['fragrance', 'Fragrance', 'Demo Blush Eau de Parfum', '50 ml', 'Fragrance', 'Pale pink', 'Floral fragrance', 999, 15, 4.3],
  ['fragrance', 'Fragrance', 'Demo Amber Eau de Parfum', '50 ml', 'Fragrance', 'Amber', 'Warm fragrance', 1099, 15, 4.4],
  ['hair-care', 'Hair Care', 'Demo Daily Shampoo', '250 ml', 'Shampoo', 'Ivory', 'Normal hair', 399, 10, 4.1],
  ['hair-care', 'Hair Care', 'Demo Daily Conditioner', '200 ml', 'Conditioner', 'Blush', 'Normal hair', 429, 10, 4.2],
  ['bath-body', 'Bath & Body', 'Demo Body Lotion', '250 ml', 'Lotion', 'Cream', 'Normal skin', 449, 10, 4.2],
  ['bath-body', 'Bath & Body', 'Demo Amber Body Wash', '250 ml', 'Body wash', 'Amber', 'Everyday bath', 399, 10, 4.1],
  ['nail-care', 'Nail Care', 'Demo Rose Nail Polish', '10 ml', 'Nail polish', 'Rose', 'Rose shade', 249, 10, 4.2],
  ['nail-care', 'Nail Care', 'Demo Berry Nail Polish', '10 ml', 'Nail polish', 'Berry', 'Berry shade', 259, 10, 4.3],
  ['beauty-tools', 'Beauty Tools', 'Demo Makeup Brush Set', '3 pieces', 'Synthetic bristles', 'Rose', 'Makeup brushes', 599, 12, 4.2],
  ['beauty-tools', 'Beauty Tools', 'Demo Makeup Sponge', '1 piece', 'Sponge', 'Pink', 'Makeup sponge', 199, 10, 4.1],
  ['beauty-electronics', 'Beauty Electronics', 'Demo Facial Cleansing Brush', '1 device', 'Plastic and silicone', 'White', 'Facial brush device', 1499, 15, 4.3],
  ['beauty-electronics', 'Beauty Electronics', 'Demo Handheld Facial Steamer', '1 device', 'Plastic', 'White', 'Handheld device', 1799, 15, 4.2]
];
const count = {};
module.exports = rows.map(([slug, subcategory, name, size, material, color, attribute, price, discount, rating]) => {
  count[slug] = (count[slug] || 0) + 1;
  const index = count[slug];
  const image = `/product-images/beauty/${slug}-${index}.${slug === 'beauty-electronics' && index === 1 ? 'jpg' : 'webp'}`;
  return { id: `demo-beauty-${slug}-${index}`, name, category: 'Beauty', subcategory, audience: 'beauty', ageRange: null, price, discount, size: [size], color: [color], material, occasion: ['Everyday'], description: `${name}. ${attribute}. Demo catalogue attributes, price and rating are illustrative only.`, tags: ['beauty', ...subcategory.toLowerCase().split(' '), ...name.toLowerCase().split(' '), attribute.toLowerCase()], stock: 10 + index, rating, image, images: [image] };
});

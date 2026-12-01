// Demo catalogue only: prices, attributes, ages, stock and ratings are illustrative.
const rows = [
  ['baby-clothing', 'Baby Clothing', 'Cream Cotton Baby Romper', 'Cream', 'Cotton', '0-1', '0-6 months', 699, 10, 4.2],
  ['baby-clothing', 'Baby Clothing', 'Blue Cotton Baby Romper', 'Blue', 'Cotton', '0-1', '6-12 months', 749, 12, 4.3],
  ['girls-dresses', 'Girls Dresses', 'Pink Cotton Girls Dress', 'Pink', 'Cotton', '3-6', '3-4 years', 999, 15, 4.3],
  ['girls-dresses', 'Girls Dresses', 'Lavender Cotton Girls Dress', 'Lavender', 'Cotton', '3-6', '5-6 years', 1099, 15, 4.4],
  ['boys-clothing', 'Boys Clothing', 'Blue Shirt and Shorts Set', 'Blue', 'Cotton', '1-2', '1-2 years', 899, 12, 4.2],
  ['boys-clothing', 'Boys Clothing', 'Beige Shirt and Shorts Set', 'Beige', 'Cotton', '1-2', '1-2 years', 949, 12, 4.3],
  ['baby-footwear', 'Baby Footwear', 'Cream Knitted Baby Booties', 'Cream', 'Knit textile', '0-1', '0-6 months', 399, 10, 4.2],
  ['baby-footwear', 'Baby Footwear', 'Blue Baby Booties', 'Blue', 'Textile', '0-1', '6-12 months', 449, 10, 4.3],
  ['kids-footwear', 'Kids Footwear', 'Pink Kids Canvas Shoes', 'Pink', 'Canvas', '3-6', 'EU 26', 899, 12, 4.2],
  ['kids-footwear', 'Kids Footwear', 'Navy Kids Canvas Shoes', 'Navy', 'Canvas', '3-6', 'EU 28', 949, 12, 4.3],
  ['baby-care', 'Baby Care', 'Baby Bath Wash', 'White', 'Liquid', '0-1', '250 ml', 349, 10, 4.1],
  ['baby-care', 'Baby Care', 'Baby Lotion', 'Cream', 'Lotion', '0-1', '200 ml', 399, 10, 4.2],
  ['feeding-essentials', 'Feeding Essentials', 'Baby Feeding Bottle', 'Cream', 'Plastic', '0-1', '240 ml', 349, 10, 4.1],
  ['feeding-essentials', 'Feeding Essentials', 'Baby Feeding Bowl and Spoon', 'Blush', 'Silicone', '1-2', '2 pieces', 499, 10, 4.2],
  ['toys', 'Toys', 'Wooden Stacking Rings', 'Pastel', 'Wood', '3-6', 'One set', 599, 10, 4.2],
  ['toys', 'Toys', 'Wooden Toy Car', 'Natural', 'Wood', '3-6', 'One piece', 499, 10, 4.1],
  ['school-essentials', 'School Essentials', 'Pink Kids School Backpack', 'Pink', 'Textile', '3-6', 'One size', 899, 15, 4.3],
  ['school-essentials', 'School Essentials', 'Navy Kids Pencil Case', 'Navy', 'Textile', '3-6', 'One size', 299, 10, 4.1],
  ['mother-baby', 'Mother & Baby', 'Beige Muslin Baby Blanket', 'Beige', 'Cotton', '0-1', 'One size', 599, 10, 4.2],
  ['mother-baby', 'Mother & Baby', 'Blush Changing Mat', 'Blush', 'Textile', '0-1', 'One size', 799, 12, 4.3]
];
const count = {};
module.exports = rows.map(([slug, subcategory, name, color, material, ageRange, size, price, discount, rating]) => {
  const index = count[slug] = (count[slug] || 0) + 1;
  const image = `/product-images/baby-kids/${slug}-${index}.${slug === 'baby-clothing' && index === 1 ? 'jpg' : 'webp'}`;
  return { id: `demo-baby-kids-${slug}-${index}`, name: `Demo ${name}`, category: 'Baby & Kids', subcategory, audience: subcategory === 'Girls Dresses' ? 'girls' : 'baby-toddler', ageRange, price, discount, size: [size], color: [color], material, occasion: ['Everyday'], description: `Demo ${name}. Catalogue details, age range, availability, price and rating are illustrative only.`, tags: ['baby', 'kids', ...subcategory.toLowerCase().split(' '), ...name.toLowerCase().split(' ')], stock: 10 + index, rating, image, images: [image] };
});

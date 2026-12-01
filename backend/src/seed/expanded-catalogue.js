// Illustrative demo catalogue; names, specifications, prices and ratings are not supplier claims.
const makeup = [
  ['Lipstick', 'lipstick', 'Rose', '4 g', 399, '/product-images/beauty/makeup-1.webp'],
  ['Foundation', 'foundation', 'Beige', '30 ml', 599, '/product-images/beauty/demo-foundation.png'],
  ['Concealer', 'concealer', 'Beige', '6 ml', 449, '/product-images/beauty/demo-concealer.png'],
  ['Blush', 'blush', 'Coral', '8 g', 449, '/product-images/beauty/makeup-2.webp'],
  ['Highlighter', 'highlighter', 'Champagne', '8 g', 499, '/product-images/beauty/demo-highlighter.png'],
  ['Eyeshadow', 'eyeshadow', 'Brown', '12 shades', 699, '/product-images/beauty/demo-eyeshadow.png'],
  ['Eyeliner', 'eyeliner', 'Black', '1 pen', 349, '/product-images/beauty/demo-eyeliner.png'],
  ['Kajal', 'kajal', 'Black', '1 pencil', 249, '/product-images/beauty/demo-kajal.png'],
  ['Mascara', 'mascara', 'Black', '8 ml', 399, '/product-images/beauty/demo-mascara.png'],
  ['Compact Powder', 'compact-powder', 'Beige', '9 g', 449, '/product-images/beauty/demo-compact-powder.png'],
  ['Makeup Kits', 'makeup-kit', 'Multicolor', '1 kit', 899, '/product-images/beauty/demo-makeup-kit.png'],
  ['Makeup Brushes', 'makeup-brushes', 'Rose', '3 pieces', 499, '/product-images/beauty/beauty-tools-1.webp'],
  ['Beauty Blenders', 'beauty-blenders', 'Pink', '1 piece', 199, '/product-images/beauty/beauty-tools-2.webp']
];
const products = makeup.flatMap(([subcategory, slug, color, size, price, image]) => [1, 2].map((variant) => ({
  id: `demo-expanded-${slug}-${variant}`, name: `Demo ${color} ${subcategory} ${variant === 1 ? 'Single' : 'Duo'}`,
  category: 'Beauty', subcategory, audience: 'beauty', ageRange: null,
  price: variant === 1 ? price : Math.round(price * 1.8), discount: 10 + (variant - 1) * 5,
  size: [variant === 1 ? size : `2 x ${size}`], color: [color], material: 'Cosmetic', occasion: ['Everyday', 'Party'],
  description: `Demo ${color.toLowerCase()} ${subcategory.toLowerCase()}, ${variant === 1 ? 'single' : 'two-pack'}. Illustrative catalogue information, price and rating.`,
  tags: ['beauty', 'makeup', slug, ...subcategory.toLowerCase().split(' ')], stock: 12 + variant,
  rating: 4.2 + (variant - 1) * 0.1, image, images: [image]
})));
const devices = [
  ['Hair Straightener', 'straightener', 'Black', 'Corded styling tool', 1299, '/product-images/beauty/demo-straightener.png'],
  ['Hair Curler', 'curler', 'Black', 'Corded curling tool', 1399, '/product-images/beauty/demo-curler.png'],
  ['Hair Dryer', 'dryer', 'Black', 'Corded dryer', 1499, '/product-images/beauty/demo-dryer.png'],
  ['Facial Steamer', 'steamer', 'White', 'Handheld steamer', 1699, '/product-images/beauty/beauty-electronics-2.webp'],
  ['Face Massager', 'massager', 'Pink', 'Handheld facial roller', 899, '/product-images/beauty/demo-massager.png'],
  ['Trimmer / Grooming Device', 'trimmer', 'Black', 'Handheld grooming trimmer', 1099, '/product-images/beauty/demo-trimmer.png'],
  ['Beauty Devices', 'beauty-device', 'White', 'Facial cleansing brush', 1299, '/product-images/beauty/beauty-electronics-1.jpg']
];
products.push(...devices.flatMap(([subcategory, slug, color, spec, price, image]) => [1, 2].map((variant) => ({
  id: `demo-expanded-${slug}-${variant}`, name: `Demo ${subcategory} ${variant === 1 ? 'Single' : 'Duo Set'}`,
  category: 'Beauty', subcategory, audience: 'beauty', ageRange: null, price: variant === 1 ? price : Math.round(price * 1.8),
  discount: 10, size: [variant === 1 ? '1 device' : '2 devices'], color: [color], material: 'Plastic and metal',
  occasion: ['Everyday'], description: `${spec}. ${variant === 1 ? 'One device' : 'Two-device set'}. Demo specifications and price are illustrative.`,
  tags: ['beauty', 'beauty electronics', 'device', slug, ...subcategory.toLowerCase().split(' ')], stock: 10 + variant,
  rating: 4.2 + (variant - 1) * 0.1, image, images: [image]
}))));
const girls = [
  ['Girls Western Dresses', 'girls-western', 'Blue', 'Denim', 'Everyday', 1199, '/product-images/baby-kids/demo-western-dress.png'],
  ['Party Dresses', 'party-dress', 'Pink', 'Tulle', 'Party', 1499, '/product-images/baby-kids/demo-party-dress.png'],
  ['Casual Dresses', 'casual-dress', 'Yellow', 'Cotton', 'Everyday', 799, '/product-images/baby-kids/demo-casual-dress.png'],
  ['Frocks', 'frock', 'Lavender', 'Cotton', 'Everyday', 899, '/product-images/baby-kids/demo-frock.png'],
  ['Co-ord Sets', 'coord', 'Purple', 'Cotton', 'Everyday', 1099, '/product-images/baby-kids/demo-coord.png']
];
products.push(...girls.flatMap(([subcategory, slug, color, material, occasion, price, image]) => ['3-4', '5-6'].map((ageRange) => ({
  id: `demo-expanded-${slug}-${ageRange}`, name: `Demo ${color} ${subcategory} ${ageRange} years`,
  category: 'Baby & Kids', subcategory, audience: 'girls', ageRange, price, discount: 10,
  size: [`${ageRange} years`], color: [color], material, occasion: [occasion],
  description: `Demo ${color.toLowerCase()} ${subcategory.toLowerCase()} in size ${ageRange} years. Catalogue details and price are illustrative.`,
  tags: ['baby', 'kids', 'girls', 'girls dresses', 'outfit', slug, ...subcategory.toLowerCase().split(' ')], stock: 12,
  rating: 4.3, image, images: [image]
}))));
module.exports = products;

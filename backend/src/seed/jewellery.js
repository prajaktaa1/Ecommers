// Illustrative demo catalogue. No precious-metal purity, gemstone authenticity or ratings are certified.
const rows = [
  ['gold-jewellery', 'Gold Jewellery', 'Gold-tone Floral Pendant Necklace', 'Alloy', 'Gold tone', 1299, 15, 4.3],
  ['gold-jewellery', 'Gold Jewellery', 'Gold-tone Filigree Pendant Necklace', 'Alloy', 'Gold tone', 1499, 15, 4.4],
  ['silver-jewellery', 'Silver Jewellery', 'Silver-tone Leaf Pendant Necklace', 'Alloy', 'Silver tone', 1099, 12, 4.2],
  ['silver-jewellery', 'Silver Jewellery', 'Silver-tone Floral Pendant Necklace', 'Alloy', 'Silver tone', 1199, 12, 4.3],
  ['diamond-jewellery', 'Diamond Jewellery', 'Diamond-look Solitaire Pendant Necklace', 'Alloy and cubic zirconia', 'Silver tone', 1899, 18, 4.4],
  ['diamond-jewellery', 'Diamond Jewellery', 'Diamond-look Teardrop Pendant Necklace', 'Alloy and cubic zirconia', 'Silver tone', 1999, 18, 4.5],
  ['earrings', 'Earrings', 'Gold-tone Twisted Hoop Earrings', 'Alloy', 'Gold tone', 799, 10, 4.2],
  ['earrings', 'Earrings', 'Gold-tone Floral Stud Earrings', 'Alloy', 'Gold tone', 699, 10, 4.3],
  ['necklaces', 'Necklaces', 'Rose-gold-tone Teardrop Pendant Necklace', 'Alloy', 'Rose-gold tone', 999, 12, 4.3],
  ['necklaces', 'Necklaces', 'Silver-tone Layered Pendant Necklace', 'Alloy', 'Silver tone', 1099, 12, 4.2],
  ['bangles', 'Bangles', 'Gold-tone Engraved Bangle Set', 'Alloy', 'Gold tone', 1199, 15, 4.2],
  ['bangles', 'Bangles', 'Rose-gold-tone Textured Bangle Set', 'Alloy', 'Rose-gold tone', 1299, 15, 4.3],
  ['rings', 'Rings', 'Gold-tone Floral Cubic Zirconia Ring', 'Alloy and cubic zirconia', 'Gold tone', 899, 10, 4.2],
  ['rings', 'Rings', 'Silver-tone Teardrop Cubic Zirconia Ring', 'Alloy and cubic zirconia', 'Silver tone', 999, 10, 4.4],
  ['bridal-jewellery', 'Bridal Jewellery', 'Gold-tone Red-stone Bridal Jewellery Set', 'Alloy and imitation stones', 'Gold tone', 2599, 18, 4.5],
  ['bridal-jewellery', 'Bridal Jewellery', 'Rose-gold-tone Bridal Jewellery Set', 'Alloy and imitation stones', 'Rose-gold tone', 2399, 18, 4.4],
  ['daily-wear-jewellery', 'Daily Wear Jewellery', 'Silver-tone Round Pendant Necklace', 'Alloy', 'Silver tone', 699, 10, 4.2],
  ['daily-wear-jewellery', 'Daily Wear Jewellery', 'Gold-tone Heart Pendant Necklace', 'Alloy', 'Gold tone', 749, 10, 4.3],
  ['fashion-jewellery', 'Fashion Jewellery', 'Colourful Enamel Floral Pendant Necklace', 'Alloy and enamel', 'Multicolour', 899, 12, 4.2],
  ['fashion-jewellery', 'Fashion Jewellery', 'Silver-tone Geometric Pendant Necklace', 'Alloy', 'Silver tone', 949, 12, 4.3]
];
const count = {};
module.exports = rows.map(([slug, subcategory, name, material, finish, price, discount, rating]) => {
  count[slug] = (count[slug] || 0) + 1;
  const index = count[slug];
  const image = `/product-images/jewellery/${slug}-${index}.${index === 1 && (slug === 'earrings' || slug === 'bridal-jewellery') ? 'jpg' : 'webp'}`;
  return { id: `demo-jewellery-${slug}-${index}`, name, category: 'Jewellery', subcategory, audience: 'women', ageRange: null, price, discount, size: ['One Size'], color: [finish], material, occasion: subcategory === 'Bridal Jewellery' ? ['Wedding', 'Festive'] : ['Everyday', 'Celebration'], description: `${name}. Demo catalogue item with illustrative pricing and rating; precious metal and gemstone authenticity are not certified.`, tags: ['jewellery', ...subcategory.toLowerCase().split(' '), ...name.toLowerCase().split(' ')], stock: 10 + index, rating, image, images: [image] };
});

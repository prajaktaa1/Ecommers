const Product = require('../models/Product');
const sarees = require('./sarees');
const jewellery = require('./jewellery');
const beauty = require('./beauty');
const bags = require('./bags');
const footwear = require('./footwear');
const babyKids = require('./baby-kids');
const expandedCatalogue = require('./expanded-catalogue');

const products = [
  { id: 'silk-saree', name: 'Embroidered Festive Saree', category: 'Women', subcategory: 'Sarees', audience: 'women', ageRange: null, price: 2899, discount: 15, size: ['Free Size'], color: ['Berry', 'Gold'], material: 'Silk blend', occasion: ['Festive', 'Wedding'], tags: ['saree', 'ethnic', 'occasion'], stock: 14, rating: 4.9, image: '/images/catalogue-saree.jpg' },
  { id: 'floral-kurti', name: 'Everyday Floral Kurti', category: 'Women', subcategory: 'Kurtis', audience: 'women', ageRange: null, price: 1499, discount: 10, size: ['S', 'M', 'L', 'XL'], color: ['Pastel Yellow'], material: 'Cotton', occasion: ['Everyday', 'Work'], tags: ['kurti', 'workwear', 'floral'], stock: 20, rating: 4.7, image: '/images/catalogue-kurti.webp' },
  { id: 'rose-gold-set', name: 'Rose Gold Jewellery Set', category: 'Jewellery', subcategory: 'Necklaces', audience: 'women', ageRange: null, price: 2199, discount: 20, size: ['One Size'], color: ['Rose Gold'], material: 'Alloy', occasion: ['Wedding', 'Party'], tags: ['jewellery', 'necklace', 'earrings'], stock: 9, rating: 4.8, image: '/images/catalogue-jewellery-set.jpg' },
  { id: 'matte-lipstick', name: 'Velvet Matte Lipstick Duo', category: 'Beauty', subcategory: 'Lipsticks', audience: 'beauty', ageRange: null, price: 899, discount: 12, size: ['2 Pieces'], color: ['Rose', 'Berry'], material: 'Cream matte', occasion: ['Everyday', 'Party'], tags: ['makeup', 'lipstick', 'beauty'], stock: 28, rating: 4.6, image: '/images/catalogue-makeup.jpg' },
  { id: 'block-heels', name: 'Comfort Block Heel Sandals', category: 'Footwear', subcategory: 'Heels', audience: 'women', ageRange: null, price: 1899, discount: 18, size: ['36', '37', '38', '39'], color: ['Black'], material: 'Leather', occasion: ['Party', 'Everyday'], tags: ['footwear', 'heels', 'sandals'], stock: 16, rating: 4.7, image: '/images/catalogue-block-heels.jpg' },
  { id: 'baby-care', name: 'Baby Care Essentials Kit', category: 'Baby & Kids', subcategory: 'Baby Care', audience: 'baby-toddler', ageRange: '1-2', price: 1799, discount: 8, size: ['Starter Set'], color: ['Pastel yellow'], material: 'Gentle care', occasion: ['Everyday', 'Gifting'], tags: ['baby', 'care', 'essentials'], stock: 11, rating: 4.8, image: '/images/catalogue-baby-care.jpg' },
  { id: 'baby-romper', name: 'Baby Cotton Romper Set', category: 'Baby & Kids', subcategory: 'Baby Clothing', audience: 'baby-toddler', ageRange: '1-2', price: 1199, discount: 15, size: ['1-2 Years'], color: ['Cream'], material: 'Cotton', occasion: ['Everyday', 'Outing'], tags: ['baby', 'romper', 'clothing'], stock: 19, rating: 4.9, image: '/images/catalogue-baby-romper.jpg' },
  { id: 'occasion-handbag', name: 'Embellished Occasion Handbag', category: 'Bags', subcategory: 'Handbags', audience: 'women', ageRange: null, price: 1899, discount: 15, size: ['One Size'], color: ['Gold'], material: 'Vegan leather', occasion: ['Party', 'Wedding'], tags: ['bag', 'handbag', 'occasion'], stock: 15, rating: 4.8, image: '/images/bag.jpg' }
  ,{ id: 'cleansing-brush', name: 'Facial Cleansing Brush Device', category: 'Beauty', subcategory: 'Beauty Electronics', audience: 'beauty', ageRange: null, price: 2299, discount: 10, size: ['One Size'], color: ['White'], material: 'Silicone', occasion: ['Everyday'], tags: ['beauty', 'cleansing', 'device'], stock: 12, rating: 4.8, image: '/product-images/seller-beauty-device.jpg' }
  ,{ id: 'baby-sleepwear', name: 'Baby Fleece Sleepwear', category: 'Baby & Kids', subcategory: 'Baby Clothing', audience: 'baby-toddler', ageRange: '1-2', price: 1399, discount: 10, size: ['1-2 Years'], color: ['Brown'], material: 'Fleece', occasion: ['Everyday'], tags: ['baby', 'sleepwear', 'clothing'], stock: 10, rating: 4.8, image: '/images/catalogue-baby-wear.jpg' }
];

const seedProducts = async () => {
  await Promise.all([...products, ...sarees, ...jewellery, ...beauty, ...bags, ...footwear, ...babyKids, ...expandedCatalogue].map((product) => Product.updateOne({ id: product.id }, { $setOnInsert: product }, { upsert: true })));
  console.log('Ensured ShopAI products are seeded');
};

module.exports = seedProducts;

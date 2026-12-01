const Product = require('../models/Product');
const WishlistItem = require('../models/WishlistItem');

const toWishlistResponse = (item) => ({
  id: item.product.id,
  category: item.product.subcategory,
  name: item.product.name,
  price: item.product.price,
  discount: item.product.discount,
  rating: item.product.rating,
  image: item.product.image,
  imageAlt: item.product.name,
  stock: item.product.stock
});

const getWishlist = async (req, res) => {
  try {
    const items = await WishlistItem.find({ user: req.user.userId }).populate('product').sort({ createdAt: -1 });
    return res.status(200).json(items.filter((item) => item.product).map(toWishlistResponse));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load wishlist', error: error.message });
  }
};

const addToWishlist = async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.productId });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    let item = await WishlistItem.findOne({ user: req.user.userId, product: product._id }).populate('product');
    if (item) return res.status(200).json(toWishlistResponse(item));

    item = await WishlistItem.create({ user: req.user.userId, product: product._id });
    await item.populate('product');
    return res.status(201).json(toWishlistResponse(item));
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Product is already in the wishlist' });
    return res.status(500).json({ message: 'Unable to add item to wishlist', error: error.message });
  }
};

const deleteWishlistItem = async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.productId });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const item = await WishlistItem.findOneAndDelete({ user: req.user.userId, product: product._id });
    if (!item) return res.status(404).json({ message: 'Wishlist item not found' });
    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ message: 'Unable to remove wishlist item', error: error.message });
  }
};

module.exports = { getWishlist, addToWishlist, deleteWishlistItem };

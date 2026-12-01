const CartItem = require('../models/CartItem');
const Product = require('../models/Product');

const toCartResponse = (item) => {
  const product = item.product;
  return {
    itemId: item._id.toString(),
    id: product.id,
    category: product.subcategory,
    name: product.name,
    price: product.price,
    discount: product.discount,
    rating: product.rating,
    image: product.image,
    imageAlt: product.name,
    stock: product.stock,
    quantity: item.quantity
  };
};

const getCart = async (req, res) => {
  try {
    const items = await CartItem.find({ user: req.user.userId }).populate('product').sort({ createdAt: -1 });
    return res.status(200).json(items.filter((item) => item.product).map(toCartResponse));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load cart', error: error.message });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be a positive integer' });
    }
    const product = await Product.findOne({ id: productId });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.stock < quantity) return res.status(409).json({ message: 'Requested quantity exceeds available stock' });

    const item = await CartItem.findOneAndUpdate(
      { user: req.user.userId, product: product._id, quantity: { $lte: product.stock - quantity } },
      { $inc: { quantity } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).populate('product');

    return res.status(201).json(toCartResponse(item));
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Requested quantity exceeds available stock or cart changed; retry' });
    return res.status(500).json({ message: 'Unable to add item to cart', error: error.message });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    if (!Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ message: 'Quantity must be a positive integer' });
    const existing = await CartItem.findOne({ _id: req.params.itemId, user: req.user.userId }).populate('product');
    if (!existing || !existing.product) return res.status(404).json({ message: 'Cart item not found' });
    if (quantity > existing.product.stock) return res.status(409).json({ message: 'Requested quantity exceeds available stock' });
    const item = await CartItem.findOneAndUpdate(
      { _id: req.params.itemId, user: req.user.userId },
      { quantity },
      { new: true, runValidators: true }
    ).populate('product');
    if (!item) return res.status(404).json({ message: 'Cart item not found' });
    return res.status(200).json(toCartResponse(item));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update cart item', error: error.message });
  }
};

const deleteCartItem = async (req, res) => {
  try {
    const item = await CartItem.findOneAndDelete({ _id: req.params.itemId, user: req.user.userId });
    if (!item) return res.status(404).json({ message: 'Cart item not found' });
    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ message: 'Unable to remove cart item', error: error.message });
  }
};

module.exports = { getCart, addToCart, updateCartItem, deleteCartItem };

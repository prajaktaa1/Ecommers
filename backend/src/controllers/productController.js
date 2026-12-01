const Product = require('../models/Product');

const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: 1 }).lean();
    return res.status(200).json(products);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load products', error: error.message });
  }
};

const getProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.id }).lean();
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.status(200).json(product);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load product', error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    return res.status(201).json(product);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'A product with this id already exists' });
    return res.status(500).json({ message: 'Unable to create product', error: error.message });
  }
};

const replaceProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndReplace({ id: req.params.id }, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.status(200).json(product);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to replace product', error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndUpdate({ id: req.params.id }, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.status(200).json(product);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update product', error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({ id: req.params.id });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ message: 'Unable to delete product', error: error.message });
  }
};

module.exports = { getProducts, getProduct, createProduct, replaceProduct, updateProduct, deleteProduct };

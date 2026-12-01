const SavedLook = require('../models/SavedLook');
const Product = require('../models/Product');
const mongoose = require('mongoose');

const clean = value => value.replace(/<[^>]*>/g, '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
async function createLook(req, res) {
  try {
    const { name, productIds, explanation = '' } = req.body;
    if (typeof name !== 'string' || !clean(name) || name.length > 100 || !Array.isArray(productIds) || !productIds.length || productIds.length > 12 || productIds.some(id => typeof id !== 'string' || !id || id.length > 100) || new Set(productIds).size !== productIds.length || typeof explanation !== 'string' || explanation.length > 1000) return res.status(400).json({ message: 'Enter a valid name and unique products.' });
    const products = await Product.find({ id: { $in: productIds } }).lean();
    const found = new Set(products.map(product => product.id));
    if (productIds.some(id => !found.has(id))) return res.status(400).json({ message: 'One or more products do not exist.' });
    const look = await SavedLook.create({ user: req.user.userId, name: clean(name), productIds, explanation: clean(explanation) });
    return res.status(201).json({ id: look._id, name: look.name });
  } catch { return res.status(500).json({ message: 'Unable to save look.' }); }
}
async function listLooks(req, res) {
  try {
    const looks = await SavedLook.find({ user: req.user.userId }).sort({ createdAt: -1 }).lean();
    const ids = [...new Set(looks.flatMap(look => look.productIds))];
    const products = await Product.find({ id: { $in: ids } }).lean();
    const byId = new Map(products.map(product => [product.id, product]));
    return res.json(looks.map(look => {
      const items = look.productIds.map(id => byId.get(id) || { id, unavailable: true });
      return { id: look._id, name: look.name, explanation: look.explanation, createdAt: look.createdAt, products: items, total: items.reduce((sum, item) => sum + (item.price || 0), 0) };
    }));
  } catch { return res.status(500).json({ message: 'Unable to load saved looks.' }); }
}
async function deleteLook(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Look not found.' });
    const deleted = await SavedLook.findOneAndDelete({ _id: req.params.id, user: req.user.userId });
    return deleted ? res.status(204).end() : res.status(404).json({ message: 'Look not found.' });
  } catch { return res.status(500).json({ message: 'Unable to delete look.' }); }
}
module.exports = { createLook, listLooks, deleteLook };

const User = require('../models/User');
const Product = require('../models/Product');

const recordView = async (req, res) => {
  try {
    const id = req.params.productId;
    if (!await Product.exists({ id })) return res.status(404).json({ message: 'Product not found' });
    // A single atomic update keeps concurrent views unique and bounded per customer.
    const user = await User.findByIdAndUpdate(req.user.userId, [{ $set: { recentlyViewed: { $slice: [
      { $concatArrays: [[{ $literal: id }], { $filter: { input: { $ifNull: ['$recentlyViewed', []] }, as: 'item', cond: { $ne: ['$$item', { $literal: id }] } } }] }, 10
    ] } } }], { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.status(204).end();
  } catch { return res.status(500).json({ message: 'Unable to record viewed product' }); }
};

const getRecentlyViewed = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('recentlyViewed').lean();
    if (!user) return res.status(404).json({ message: 'User not found' });
    const ids = (user.recentlyViewed || []).slice(0, 10);
    const products = await Product.find({ id: { $in: ids } }).lean();
    const byId = new Map(products.map(product => [product.id, product]));
    return res.json(ids.map(id => byId.get(id)).filter(Boolean));
  } catch { return res.status(500).json({ message: 'Unable to load viewed products' }); }
};
module.exports = { recordView, getRecentlyViewed };

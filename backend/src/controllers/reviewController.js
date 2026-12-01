const mongoose = require('mongoose');
const Review = require('../models/Review');
const Order = require('../models/Order');
const Product = require('../models/Product');

const purchaseQuery = (user, productId) => ({ user, 'items.productId': productId, status: { $ne: 'Cancelled' }, $or: [{ paymentMethod: 'cod' }, { paymentStatus: 'Paid' }] });
const sanitize = text => text.replace(/<[^>]*>/g, '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
const listReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.id }).sort({ createdAt: -1 }).select('rating text createdAt').lean();
    return res.json({ count: reviews.length, average: reviews.length ? Math.round(reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length * 10) / 10 : 0, reviews });
  } catch { return res.status(500).json({ message: 'Unable to load reviews' }); }
};
const eligibleOrders = async (req, res) => {
  try {
    if (req.user.role !== 'customer') return res.status(403).json({ message: 'Customer account required.' });
    const orders = await Order.find(purchaseQuery(req.user.userId, req.params.id)).select('_id orderNumber').lean();
    const reviews = await Review.find({ user: req.user.userId, productId: req.params.id }).select('order').lean();
    const reviewed = new Set(reviews.map(item => String(item.order)));
    return res.json(orders.filter(order => !reviewed.has(String(order._id))).map(order => ({ id: order._id, orderNumber: order.orderNumber })));
  } catch { return res.status(500).json({ message: 'Unable to check review eligibility' }); }
};
const createReview = async (req, res) => {
  try {
    if (req.user.role !== 'customer') return res.status(403).json({ message: 'Customer account required.' });
    const { orderId, rating, text = '' } = req.body;
    if (!mongoose.isValidObjectId(orderId) || !Number.isInteger(rating) || rating < 1 || rating > 5 || typeof text !== 'string' || text.length > 1000) return res.status(400).json({ message: 'Enter a valid order, rating and review.' });
    if (!await Product.exists({ id: req.params.id })) return res.status(404).json({ message: 'Product not found' });
    if (!await Order.exists({ _id: orderId, ...purchaseQuery(req.user.userId, req.params.id) })) return res.status(403).json({ message: 'A qualifying purchase is required.' });
    const review = await Review.create({ user: req.user.userId, order: orderId, productId: req.params.id, rating, text: sanitize(text) });
    return res.status(201).json({ rating: review.rating, text: review.text, createdAt: review.createdAt });
  } catch (error) { if (error.code === 11000) return res.status(409).json({ message: 'You already reviewed this product for this order.' }); return res.status(500).json({ message: 'Unable to save review' }); }
};
module.exports = { listReviews, eligibleOrders, createReview };

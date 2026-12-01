const CartItem = require('../models/CartItem');
const Order = require('../models/Order');
const { randomUUID } = require('crypto');
const { calculateCoupon } = require('./couponController');

const toOrderResponse = (order) => ({
  id: order._id.toString(),
  orderNumber: order.orderNumber,
  placedAt: order.createdAt,
  status: order.status,
  statusHistory: order.statusHistory || [],
  total: order.total,
  subtotal: order.subtotal ?? order.total,
  discount: order.discount || 0,
  couponCode: order.couponCode,
  paymentMethod: order.paymentMethod,
  paymentStatus: order.paymentStatus || 'Pending',
  cardLast4: order.cardLast4,
  demoTransactionId: order.demoTransactionId,
  paidAt: order.paidAt,
  address: order.address,
  items: order.items.map((item) => ({
    id: item.productId, category: item.category, name: item.name, price: item.price, discount: item.discount,
    rating: item.rating, image: item.image, imageAlt: item.imageAlt, quantity: item.quantity
  }))
});

const createOrder = async (req, res) => {
  try {
    const { address, paymentMethod, cardLast4, couponCode } = req.body;
    if (!address || !paymentMethod) return res.status(400).json({ message: 'Address and payment method are required' });
    if (!['cod', 'online', 'card', 'upi', 'netbanking'].includes(paymentMethod)) return res.status(400).json({ message: 'Invalid payment method' });
    if (paymentMethod === 'card' && !['1111', '0002'].includes(cardLast4)) return res.status(400).json({ message: 'Valid demo card details are required' });
    if (Object.keys(req.body).some((key) => !['address', 'paymentMethod', 'cardLast4', 'couponCode'].includes(key))) return res.status(400).json({ message: 'Unexpected order data' });
    const safeAddress = Object.fromEntries(['fullName', 'email', 'phone', 'address', 'city', 'state', 'pincode'].map((key) => [key, address[key]]));
    const cartItems = await CartItem.find({ user: req.user.userId }).populate('product');
    const availableItems = cartItems.filter((item) => item.product);
    if (!availableItems.length) return res.status(400).json({ message: 'Your cart is empty' });

    const items = availableItems.map((item) => ({
      product: item.product._id, productId: item.product.id, cartItemId: item._id, cartItemUpdatedAt: item.updatedAt, category: item.product.subcategory, name: item.product.name,
      price: item.product.price, discount: item.product.discount, rating: item.product.rating, image: item.product.image,
      imageAlt: item.product.name, quantity: item.quantity
    }));
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const coupon = couponCode ? calculateCoupon(couponCode, subtotal) : null;
    if (coupon?.error) return res.status(400).json({ message: coupon.error });
    const total = coupon ? coupon.total : subtotal;
    const order = await Order.create({
      user: req.user.userId,
      orderNumber: `SA-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 90 + 10)}`,
      items, address: safeAddress, paymentMethod, total, subtotal, discount: coupon?.discount || 0,
      ...(coupon ? { couponCode: coupon.code } : {}),
      paymentStatus: 'Pending', statusHistory: [{ status: 'Confirmed', at: new Date() }],
      ...(paymentMethod === 'card' ? { cardLast4 } : {})
    });
    if (paymentMethod === 'cod' || paymentMethod === 'online') await CartItem.deleteMany({ user: req.user.userId });
    return res.status(201).json(toOrderResponse(order));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to create order', error: error.message });
  }
};

const processDemoPayment = async (req, res) => {
  try {
    if (Object.keys(req.body || {}).length) return res.status(400).json({ message: 'Payment data is not accepted' });
    let order = await Order.findOne({ _id: req.params.id, user: req.user.userId });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!['card', 'upi', 'netbanking'].includes(order.paymentMethod) || !['Pending', 'Paid'].includes(order.paymentStatus)) return res.status(409).json({ message: 'Order is not eligible for demo payment' });
    if (order.paymentStatus === 'Pending') {
      const failed = order.paymentMethod === 'card' && order.cardLast4 === '0002';
      const update = failed ? { paymentStatus: 'Failed' } : { paymentStatus: 'Paid', paidAt: new Date(), demoTransactionId: `DEMO-${randomUUID()}` };
      const updated = await Order.findOneAndUpdate({ _id: order._id, user: req.user.userId, paymentStatus: 'Pending', paymentMethod: order.paymentMethod }, { $set: update }, { new: true, runValidators: true });
      order = updated || await Order.findOne({ _id: req.params.id, user: req.user.userId });
      if (!order) return res.status(404).json({ message: 'Order not found' });
      if (order.paymentStatus === 'Failed') return res.status(200).json(toOrderResponse(order));
      if (order.paymentStatus !== 'Paid') return res.status(409).json({ message: 'Order is not eligible for demo payment' });
    }
    try {
      if (order.items.some((item) => !item.cartItemId || !item.cartItemUpdatedAt)) throw new Error('Cart snapshot unavailable');
      await CartItem.deleteMany({ user: req.user.userId, $or: order.items.map((item) => ({ _id: item.cartItemId, updatedAt: item.cartItemUpdatedAt, quantity: item.quantity })) });
    } catch (error) {
      console.error('Demo payment cart cleanup pending for order', String(order._id));
      return res.status(503).json({ message: 'Demo payment succeeded, but cart cleanup is pending. Retry this payment request.', order: toOrderResponse(order) });
    }
    return res.status(200).json(toOrderResponse(order));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to process demo payment' });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.userId }).sort({ createdAt: -1 });
    return res.status(200).json(orders.map(toOrderResponse));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load orders', error: error.message });
  }
};

const getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user.userId });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    return res.status(200).json(toOrderResponse(order));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load order', error: error.message });
  }
};

const nextStatuses = {
  Confirmed: ['Packed', 'Cancelled'], Packed: ['Shipped', 'Cancelled'],
  Shipped: ['Out for Delivery', 'Cancelled'], 'Out for Delivery': ['Delivered', 'Cancelled'],
  Delivered: [], Cancelled: []
};
const listAdminOrders = async (req, res) => {
  try { const orders = await Order.find().sort({ createdAt: -1 }).limit(200); return res.json(orders.map(toOrderResponse)); }
  catch { return res.status(500).json({ message: 'Unable to load orders' }); }
};
const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const status = req.body.status;
    if (!nextStatuses[order.status]?.includes(status)) return res.status(400).json({ message: 'Invalid order status transition' });
    const updated = await Order.findOneAndUpdate({ _id: order._id, status: order.status }, { $set: { status }, $push: { statusHistory: { status, at: new Date() } } }, { new: true, runValidators: true });
    if (!updated) return res.status(409).json({ message: 'Order changed; refresh and retry' });
    return res.json(toOrderResponse(updated));
  } catch (error) { if (error.name === 'CastError') return res.status(404).json({ message: 'Order not found' }); return res.status(500).json({ message: 'Unable to update order status' }); }
};

module.exports = { createOrder, processDemoPayment, getOrders, getOrder, listAdminOrders, updateOrderStatus, nextStatuses };

const CartItem = require('../models/CartItem');

const coupons = Object.freeze({
  SHOPAI10: { percentage: 10, minimum: 999, maximum: 500 },
  WELCOME20: { percentage: 20, minimum: 1999, maximum: 800 },
  EXPIREDDEMO: { percentage: 10, minimum: 0, maximum: 500, expiresAt: '2000-01-01T00:00:00Z' }
});

function calculateCoupon(rawCode, subtotal, now = new Date()) {
  const code = typeof rawCode === 'string' ? rawCode.trim().toUpperCase() : '';
  const coupon = coupons[code];
  if (!coupon) return { error: 'Invalid promo code.' };
  if (coupon.expiresAt && now >= new Date(coupon.expiresAt)) return { error: 'This promo code has expired.' };
  if (subtotal < coupon.minimum) return { error: `Minimum cart value is ₹${coupon.minimum}.` };
  const discount = Math.min(subtotal, coupon.maximum, Math.round(subtotal * coupon.percentage) / 100);
  return { code, subtotal, discount, total: Math.max(0, Math.round((subtotal - discount) * 100) / 100) };
}

async function validateCoupon(req, res) {
  try {
    const items = await CartItem.find({ user: req.user.userId }).populate('product');
    const subtotal = items.filter(item => item.product).reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const result = calculateCoupon(req.body.code, subtotal);
    return result.error ? res.status(400).json({ message: result.error }) : res.json(result);
  } catch { return res.status(500).json({ message: 'Unable to validate promo code.' }); }
}
module.exports = { calculateCoupon, validateCoupon };

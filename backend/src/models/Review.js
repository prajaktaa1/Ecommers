const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  productId: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  text: { type: String, maxlength: 1000, default: '' }
}, { timestamps: true });
schema.index({ user: 1, order: 1, productId: 1 }, { unique: true });
module.exports = mongoose.model('Review', schema);

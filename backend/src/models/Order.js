const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productId: { type: String, required: true },
    cartItemId: { type: mongoose.Schema.Types.ObjectId },
    cartItemUpdatedAt: { type: Date },
    category: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    discount: { type: Number, required: true },
    rating: { type: Number, required: true },
    image: { type: String, required: true },
    imageAlt: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    orderNumber: { type: String, required: true, unique: true },
    items: { type: [orderItemSchema], required: true },
    address: {
      fullName: { type: String, required: true }, email: { type: String, required: true }, phone: { type: String, required: true },
      address: { type: String, required: true }, city: { type: String, required: true }, state: { type: String, required: true }, pincode: { type: String, required: true }
    },
    paymentMethod: { type: String, required: true, enum: ['cod', 'online', 'card', 'upi', 'netbanking'] },
    paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' },
    cardLast4: { type: String, match: /^\d{4}$/ },
    demoTransactionId: { type: String },
    paidAt: { type: Date },
    status: { type: String, required: true, default: 'Confirmed' },
    statusHistory: { type: [{ status: { type: String, required: true }, at: { type: Date, required: true } }], default: [] },
    total: { type: Number, required: true, min: 0 },
    subtotal: { type: Number, min: 0 },
    discount: { type: Number, min: 0, default: 0 },
    couponCode: { type: String, maxlength: 40 }
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Order', orderSchema);

const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    address: { type: String, required: true, trim: true, maxlength: 250 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    state: { type: String, required: true, trim: true, maxlength: 80 },
    pincode: { type: String, required: true, trim: true, maxlength: 12 },
    isDefault: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    email: {
      type: String,
      required: false,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true
    },
    password: {
      type: String,
      required: false,
      select: false,
      minlength: 6
    },
    phone: { type: String, trim: true, maxlength: 20, default: '' },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    recentlyViewed: { type: [String], default: [] },
    addresses: { type: [addressSchema], default: [] }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('User', userSchema);

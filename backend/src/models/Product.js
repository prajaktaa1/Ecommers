const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    subcategory: { type: String, required: true, trim: true },
    audience: { type: String, required: true, enum: ['women', 'girls', 'baby-toddler', 'beauty'] },
    ageRange: { type: String, default: null },
    price: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, min: 0, max: 100 },
    size: { type: [String], required: true },
    color: { type: [String], required: true },
    material: { type: String, required: true, trim: true },
    description: { type: String, trim: true, maxlength: 600, default: '' },
    occasion: { type: [String], required: true },
    tags: { type: [String], required: true },
    stock: { type: Number, required: true, min: 0 },
    rating: { type: Number, required: true, min: 0, max: 5 },
    image: { type: String, required: true, trim: true },
    images: { type: [String], default: [] }
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Product', productSchema);

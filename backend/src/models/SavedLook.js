const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  productIds: { type: [String], required: true },
  explanation: { type: String, default: '', maxlength: 1000 }
}, { timestamps: true });
module.exports = mongoose.model('SavedLook', schema);

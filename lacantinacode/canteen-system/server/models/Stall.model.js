const mongoose = require('mongoose');

const stallSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  canteenId: { type: mongoose.Schema.Types.ObjectId, ref: 'Canteen', required: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // The stall owner
  imageUrl: { type: String, default: null },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

stallSchema.index({ canteenId: 1 });
stallSchema.index({ ownerId: 1 });

module.exports = mongoose.model('Stall', stallSchema);

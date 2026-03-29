const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  stallId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Stall', required: true },
  price:       { type: Number, required: true, min: 0 },
  category:    { type: String, required: true, enum: ['Meals', 'Snacks', 'Beverages'] },
  isAvailable: { type: Boolean, default: true },
  imageUrl:    { type: String, default: null },
});

foodItemSchema.index({ category: 1 });

module.exports = mongoose.model('FoodItem', foodItemSchema);

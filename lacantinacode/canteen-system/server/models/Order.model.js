const mongoose = require('mongoose');

const ORDER_STATUSES = ['Placed', 'Preparing', 'Ready', 'Delivered'];

const orderItemSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem', required: true },
  name:   { type: String, required: true },
  price:  { type: Number, required: true, min: 0 },
  qty:    { type: Number, required: true, min: 1 },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  userId:       { type: mongoose.Schema.Types.ObjectId,
                  ref: 'User', required: true },
  stallId:      { type: mongoose.Schema.Types.ObjectId,
                  ref: 'Stall', required: true },
  items:        { type: [orderItemSchema],
                  required: true,
                  validate: v => v.length > 0 },
  totalPrice:   { type: Number, required: true, min: 0 },
  status:       { type: String, enum: ORDER_STATUSES, default: 'Placed' },
  estimatedMins:{ type: Number, min: 0, default: null },
}, { timestamps: true });

orderSchema.index({ userId: 1 });
orderSchema.index({ stallId: 1 });
orderSchema.index({ status: 1, createdAt: -1 });

orderSchema.statics.STATUSES = ORDER_STATUSES;

module.exports = mongoose.model('Order', orderSchema);

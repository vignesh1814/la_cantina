const Order = require('../models/Order.model');
const FoodItem = require('../models/FoodItem.model');

// --- Order Management ---
exports.getAllOrders = async (req, res) => {
  const orders = await Order.find()
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });
  res.json(orders);
};

exports.updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status, estimatedMins } = req.body;

  const order = await Order.findById(id);
  if (!order) {
    const e = new Error('Order not found'); e.statusCode = 404; throw e;
  }

  if (status) {
    const TRANSITIONS = { Placed:['Preparing'], Preparing:['Ready'], Ready:['Delivered'], Delivered:[] };
    if (!TRANSITIONS[order.status].includes(status)) {
      const e = new Error(`Cannot transition from ${order.status} to ${status}`); e.statusCode = 400; throw e;
    }
    order.status = status;
  }
  if (estimatedMins !== undefined) order.estimatedMins = estimatedMins;

  await order.save();
  res.json({ message: 'Order updated', order });
};

// --- Menu Management ---
exports.addMenuItem = async (req, res) => {
  const item = await FoodItem.create(req.body);
  res.status(201).json({ message: 'Menu item created', item });
};

exports.updateMenuItem = async (req, res) => {
  const item = await FoodItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!item) {
    const e = new Error('Item not found'); e.statusCode = 404; throw e;
  }
  res.json({ message: 'Menu item updated', item });
};

exports.deleteMenuItem = async (req, res) => {
  const item = await FoodItem.findByIdAndDelete(req.params.id);
  if (!item) {
    const e = new Error('Item not found'); e.statusCode = 404; throw e;
  }
  res.json({ message: 'Menu item deleted' });
};

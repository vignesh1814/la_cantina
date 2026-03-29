const Stall = require('../models/Stall.model');
const FoodItem = require('../models/FoodItem.model');
const Order = require('../models/Order.model');
const asyncHandler = require('../utils/asyncHandler');

// Helper to get owner's stall
const getOwnerStall = async (userId) => {
  const stall = await Stall.findOne({ ownerId: userId });
  if (!stall) {
    const err = new Error('No stall assigned to this owner');
    err.statusCode = 403;
    throw err;
  }
  return stall;
};

exports.getMenu = asyncHandler(async (req, res) => {
  const stall = await getOwnerStall(req.user.id);
  const menu = await FoodItem.find({ stallId: stall._id }).lean();
  res.status(200).json(menu);
});

exports.createItem = asyncHandler(async (req, res) => {
  const stall = await getOwnerStall(req.user.id);
  const { name, price, category, isAvailable, imageUrl } = req.body;
  
  const newItem = await FoodItem.create({
    name, price, category, isAvailable, imageUrl, stallId: stall._id
  });
  
  res.status(201).json(newItem);
});

exports.updateItem = asyncHandler(async (req, res) => {
  const stall = await getOwnerStall(req.user.id);
  const updated = await FoodItem.findOneAndUpdate(
    { _id: req.params.id, stallId: stall._id },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!updated) return res.status(404).json({ error: 'Item not found' });
  res.status(200).json(updated);
});

exports.getOrders = asyncHandler(async (req, res) => {
  const stall = await getOwnerStall(req.user.id);
  const orders = await Order.find({ stallId: stall._id, status: { $ne: 'Delivered' } })
    .sort({ createdAt: 1 })
    .populate('userId', 'name email');
  res.status(200).json(orders);
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const stall = await getOwnerStall(req.user.id);
  const { status, estimatedMins } = req.body;
  
  const order = await Order.findOne({ _id: req.params.id, stallId: stall._id });
  if (!order) return res.status(404).json({ error: 'Order not found' });

  if (status) {
    const TRANSITIONS = { Placed:['Preparing'], Preparing:['Ready'], Ready:['Delivered'], Delivered:[] };
    if (!TRANSITIONS[order.status].includes(status)) {
      return res.status(400).json({ error: `Cannot transition from ${order.status} to ${status}` });
    }
    order.status = status;
  }
  if (estimatedMins !== undefined) order.estimatedMins = estimatedMins;
  
  await order.save();
  res.status(200).json(order);
});

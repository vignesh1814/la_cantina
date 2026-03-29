const Order = require('../models/Order.model');
const orderService = require('../services/order.service');

exports.placeOrder = async (req, res) => {
  const order = await orderService.createOrderFromCart(req.user.id);
  res.status(201).json({ orderId: order._id });
};

exports.getOrderStatus = async (req, res) => {
  const order = await Order.findById(req.params.id).select('status estimatedMins userId');
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (order.userId.toString() !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  
  res.status(200).json({ status: order.status, estimatedMins: order.estimatedMins });
};

exports.getMyOrders = async (req, res) => {
  const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
  res.status(200).json(orders);
};
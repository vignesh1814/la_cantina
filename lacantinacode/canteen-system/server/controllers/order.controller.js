const Order = require('../models/Order.model');
const { createOrderFromCart, createOrderFromPayload } = require('../services/order.service');

exports.placeOrder = async (req, res) => {
  const hasBodyItems = Array.isArray(req.body?.items) && req.body.items.length > 0;
  const order = hasBodyItems
    ? await createOrderFromPayload(req.user.id, req.body)
    : await createOrderFromCart(req.user.id);
  res.status(201).json({ message: 'Order placed successfully', order });
};

exports.getMyOrders = async (req, res) => {
  const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(orders);
};

exports.getOrderStatus = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, userId: req.user.id });
  if (!order) {
    const e = new Error('Order not found'); e.statusCode = 404; throw e;
  }
  res.json({ status: order.status, estimatedMins: order.estimatedMins });
};

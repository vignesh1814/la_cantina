const Order = require('../models/Order.model');
const STATUSES = Order.STATUSES;

function assertValidTransition(current, next) {
  const currentIdx = STATUSES.indexOf(current);
  const nextIdx    = STATUSES.indexOf(next);
  if (nextIdx !== currentIdx + 1) {
    const err = new Error(`Invalid transition: ${current} → ${next}`);
    err.statusCode = 422;
    throw err;
  }
}

exports.getActiveOrders = async (req, res) => {
  const orders = await Order.find({ status: { $ne: 'Delivered' } })
    .sort({ createdAt: 1 })
    .populate('userId', 'name email');
  res.status(200).json(orders);
};

exports.updateOrderStatus = async (req, res) => {
  const { status, estimatedMins } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  
  assertValidTransition(order.status, status);
  
  order.status = status;
  if (estimatedMins !== undefined) order.estimatedMins = estimatedMins;
  await order.save();
  
  res.status(200).json(order);
};
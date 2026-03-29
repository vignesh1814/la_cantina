const Cart  = require('../models/Cart.model');
const Order = require('../models/Order.model');

async function createOrderFromCart(userId) {
  const cart = await Cart.findOne({ userId }).populate('items.itemId');

  if (!cart || cart.items.length === 0) {
    const err = new Error('Cart is empty'); err.statusCode = 422; throw err;
  }

  for (const ci of cart.items) {
    if (!ci.itemId) {
      const err = new Error('Cart contains a deleted item. Remove it before ordering.');
      err.statusCode = 422; throw err;
    }
    if (!ci.itemId.isAvailable) {
      const err = new Error(`'${ci.itemId.name}' is currently unavailable.`);
      err.statusCode = 422; throw err;
    }
  }

  const items = cart.items.map(ci => ({
    itemId: ci.itemId._id, name: ci.itemId.name, price: ci.itemId.price, qty: ci.qty,
  }));

  const totalPrice = items.reduce((s, i) => s + i.price * i.qty, 0);
  const order = await Order.create({ userId, items, totalPrice });
  await Cart.deleteOne({ userId });
  return order;
}

module.exports = { createOrderFromCart };

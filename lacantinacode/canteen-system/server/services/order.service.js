const Cart  = require('../models/Cart.model');
const Order = require('../models/Order.model');
const FoodItem = require('../models/FoodItem.model');

function normalizeOrderPayload(payload) {
  const stallId = payload?.stallId || payload?.stall;
  const rawItems = Array.isArray(payload?.items) ? payload.items : [];

  const items = rawItems
    .map((i) => ({
      itemId: i?.itemId || i?.menuItem,
      qty: i?.qty ?? i?.quantity,
    }))
    .filter((i) => i.itemId && Number.isFinite(Number(i.qty)));

  return { stallId, items };
}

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
  const order = await Order.create({ userId, stallId: cart.stallId, items, totalPrice });
  await Cart.deleteOne({ userId });
  return order;
}

async function createOrderFromPayload(userId, payload) {
  const { stallId, items: normalized } = normalizeOrderPayload(payload);

  if (!stallId) {
    const err = new Error('stallId is required'); err.statusCode = 422; throw err;
  }
  if (!normalized.length) {
    const err = new Error('Order items are required'); err.statusCode = 422; throw err;
  }

  const requestedIds = normalized.map((i) => i.itemId);
  const foodItems = await FoodItem.find({ _id: { $in: requestedIds } });
  const byId = new Map(foodItems.map((fi) => [String(fi._id), fi]));

  const orderItems = normalized.map((i) => {
    const fi = byId.get(String(i.itemId));
    if (!fi) {
      const err = new Error('Order contains an invalid item'); err.statusCode = 422; throw err;
    }
    if (String(fi.stallId) !== String(stallId)) {
      const err = new Error('All items must belong to the same stall'); err.statusCode = 422; throw err;
    }
    if (!fi.isAvailable) {
      const err = new Error(`'${fi.name}' is currently unavailable.`); err.statusCode = 422; throw err;
    }
    const qty = Number(i.qty);
    if (!Number.isInteger(qty) || qty < 1) {
      const err = new Error('qty must be >= 1'); err.statusCode = 422; throw err;
    }
    return { itemId: fi._id, name: fi.name, price: fi.price, qty };
  });

  const totalPrice = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
  return await Order.create({ userId, stallId, items: orderItems, totalPrice });
}

module.exports = { createOrderFromCart, createOrderFromPayload };

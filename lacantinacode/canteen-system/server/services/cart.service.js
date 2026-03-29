const Cart     = require('../models/Cart.model');

async function getEnrichedCart(userId) {
  const cart = await Cart.findOne({ userId }).populate('items.itemId');
  if (!cart) return { userId, items: [] };

  const enriched = cart.items.map(ci => {
    if (!ci.itemId) {
      return { itemId: null, name: '[Item Removed]', price: 0, qty: ci.qty, deleted: true };
    }
    return { 
      itemId: ci.itemId._id, name: ci.itemId.name, price: ci.itemId.price, 
      qty: ci.qty, isAvailable: ci.itemId.isAvailable, deleted: false 
    };
  });
  return { userId, items: enriched };
}

module.exports = { getEnrichedCart };

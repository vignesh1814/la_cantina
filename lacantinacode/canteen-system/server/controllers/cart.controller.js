const Cart = require('../models/Cart.model');
const FoodItem = require('../models/FoodItem.model');
const { getEnrichedCart } = require('../services/cart.service');

exports.getCart = async (req, res) => {
  const result = await getEnrichedCart(req.user.id);
  res.json(result);
};

exports.addToCart = async (req, res) => {
  const { itemId, qty } = req.body;
  const item = await FoodItem.findById(itemId);
  if (!item) {
    const e = new Error('Food item not found'); e.statusCode = 404; throw e;
  }

  let cart = await Cart.findOne({ userId: req.user.id });
  
  if (!cart || cart.items.length === 0) {
    if (!cart) cart = new Cart({ userId: req.user.id, items: [] });
    cart.stallId = item.stallId;
  } else {
    const ALLOW_CROSS_STALL_CART = false;
    if (!ALLOW_CROSS_STALL_CART) {
      if (cart.stallId && cart.stallId.toString() !== item.stallId.toString()) {
        const e = new Error('Cart allows items from a single stall only. Clear cart first.');
        e.statusCode = 400; throw e;
      }
    }
  }

  const existingItemIndex = cart.items.findIndex(i => i.itemId.toString() === itemId);
  if (existingItemIndex > -1) {
    cart.items[existingItemIndex].qty += qty;
  } else {
    cart.items.push({ itemId, qty });
  }

  await cart.save();
  const result = await getEnrichedCart(req.user.id);
  res.status(200).json({ message: 'Item added to cart', cart: result });
};

exports.updateCartItem = async (req, res) => {
  const { itemId } = req.params;
  const { qty } = req.body;

  const cart = await Cart.findOne({ userId: req.user.id });
  if (!cart) {
    const e = new Error('Cart not found'); e.statusCode = 404; throw e;
  }

  const itemIndex = cart.items.findIndex(i => i.itemId.toString() === itemId);
  if (itemIndex === -1) {
    const e = new Error('Item not in cart'); e.statusCode = 404; throw e;
  }

  if (qty === 0) {
    cart.items.splice(itemIndex, 1);
    // If cart is now empty, clear stall attachment
    if (cart.items.length === 0) {
      cart.stallId = null;
    }
  } else {
    cart.items[itemIndex].qty = qty;
  }

  await cart.save();
  const result = await getEnrichedCart(req.user.id);
  res.json({ message: 'Cart updated', cart: result });
};

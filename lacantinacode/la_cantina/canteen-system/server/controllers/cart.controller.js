const Cart = require('../models/Cart.model');
const FoodItem = require('../models/FoodItem.model');
const cartService = require('../services/cart.service');

exports.getCart = async (req, res) => {
  const cart = await cartService.getEnrichedCart(req.user.id);
  res.status(200).json(cart);
};

exports.addToCart = async (req, res) => {
  const { itemId, qty } = req.body;
  const foodItem = await FoodItem.findById(itemId);
  if (!foodItem) return res.status(404).json({ error: 'Item not found' });
  if (!foodItem.isAvailable) return res.status(422).json({ error: 'Item unavailable' });

  // Use positional operator or push depending on existence
  const existing = await Cart.findOne({ userId: req.user.id, 'items.itemId': itemId });
  if (existing) {
    await Cart.findOneAndUpdate(
      { userId: req.user.id, 'items.itemId': itemId },
      { $inc: { 'items.$.qty': qty } }
    );
  } else {
    await Cart.findOneAndUpdate(
      { userId: req.user.id },
      { $push: { items: { itemId, qty } } },
      { upsert: true }
    );
  }
  
  const updatedCart = await cartService.getEnrichedCart(req.user.id);
  res.status(200).json(updatedCart);
};

exports.updateItem = async (req, res) => {
  const { itemId } = req.params;
  const { qty } = req.body;
  
  if (qty === 0) {
    await Cart.findOneAndUpdate(
      { userId: req.user.id },
      { $pull: { items: { itemId } } }
    );
  } else {
    await Cart.findOneAndUpdate(
      { userId: req.user.id, 'items.itemId': itemId },
      { $set: { 'items.$.qty': qty } }
    );
  }
  const updatedCart = await cartService.getEnrichedCart(req.user.id);
  res.status(200).json(updatedCart);
};

exports.clearCart = async (req, res) => {
  await Cart.deleteOne({ userId: req.user.id });
  res.status(200).json({ message: 'Cart cleared' });
};
const FoodItem = require('../models/FoodItem.model');

exports.getMenu = async (req, res) => {
  const menu = await FoodItem.find({});
  res.json(menu);
};

exports.getMenuItem = async (req, res) => {
  const item = await FoodItem.findById(req.params.id);
  if (!item) {
    const error = new Error('Item not found'); error.statusCode = 404; throw error;
  }
  res.json(item);
};

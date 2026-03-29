const FoodItem = require('../models/FoodItem.model');
const Stall = require('../models/Stall.model');
const asyncHandler = require('../utils/asyncHandler');

exports.getStallMenu = asyncHandler(async (req, res) => {
  const { stallId } = req.params;
  
  // Optional: check if stall exists
  const stall = await Stall.findById(stallId).lean();
  if (!stall) {
    return res.status(404).json({ error: 'Stall not found' });
  }

  const query = { stallId, isAvailable: true };
  if (req.query.category) {
    query.category = req.query.category;
  }
  if (req.query.search) {
    query.name = { $regex: req.query.search, $options: 'i' };
  }

  const menu = await FoodItem.find(query).lean();
  res.status(200).json({ stall, menu });
});

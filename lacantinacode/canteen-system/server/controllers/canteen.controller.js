const Canteen = require('../models/Canteen.model');
const Stall = require('../models/Stall.model');
const asyncHandler = require('../utils/asyncHandler');

exports.getCanteens = asyncHandler(async (req, res) => {
  const canteens = await Canteen.find({ isActive: true }).lean();
  res.status(200).json(canteens);
});

exports.getStallsByCanteen = asyncHandler(async (req, res) => {
  const { canteenId } = req.params;
  const stalls = await Stall.find({ canteenId, isActive: true }).lean();
  res.status(200).json(stalls);
});

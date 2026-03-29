const express = require('express');
const router  = express.Router();
const cartController = require('../controllers/cart.controller');
const auth = require('../middleware/auth.middleware');
const { validateAddToCart, validateUpdateItem } = require('../middleware/validate.middleware');
const asyncHandler = require('../utils/asyncHandler');

router.use(auth); // Protect all cart routes

router.get('/', asyncHandler(cartController.getCart));
router.post('/add', validateAddToCart, asyncHandler(cartController.addToCart));
router.put('/update/:itemId', validateUpdateItem, asyncHandler(cartController.updateCartItem));

module.exports = router;

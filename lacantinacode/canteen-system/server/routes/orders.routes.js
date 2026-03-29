const express = require('express');
const router  = express.Router();
const orderController = require('../controllers/order.controller');
const auth = require('../middleware/auth.middleware');
const asyncHandler = require('../utils/asyncHandler');

router.use(auth); // Protect all order routes

router.post('/',    asyncHandler(orderController.placeOrder));
router.get('/',     asyncHandler(orderController.getMyOrders));
router.get('/:id/status', asyncHandler(orderController.getOrderStatus));

module.exports = router;

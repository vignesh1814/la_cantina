const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { placeOrder, getOrderStatus, getMyOrders } = require('../controllers/order.controller');
const asyncHandler = require('../utils/asyncHandler');

router.use(auth);
router.post('/', asyncHandler(placeOrder));
router.get('/my', asyncHandler(getMyOrders));
router.get('/:id/status', asyncHandler(getOrderStatus));

module.exports = router;
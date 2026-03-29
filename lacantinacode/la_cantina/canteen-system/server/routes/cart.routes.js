const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getCart, addToCart, updateItem, clearCart } = require('../controllers/cart.controller');
const { validateAddToCart, validateUpdateItem } = require('../middleware/validate.middleware');
const asyncHandler = require('../utils/asyncHandler');

router.use(auth);
router.get('/', asyncHandler(getCart));
router.post('/add', validateAddToCart, asyncHandler(addToCart));
router.put('/item/:itemId', validateUpdateItem, asyncHandler(updateItem));
router.delete('/', asyncHandler(clearCart));

module.exports = router;
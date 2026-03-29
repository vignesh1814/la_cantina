const express = require('express');
const router  = express.Router();
const adminController = require('../controllers/admin.controller');
const auth = require('../middleware/auth.middleware');
const adminOnly = require('../middleware/admin.middleware');
const { validateMenuItem, validateStatusUpdate } = require('../middleware/validate.middleware');
const asyncHandler = require('../utils/asyncHandler');

router.use(auth, adminOnly); // Protect all admin routes

// Orders
router.get('/orders', asyncHandler(adminController.getAllOrders));
router.put('/orders/:id/status', validateStatusUpdate, asyncHandler(adminController.updateOrderStatus));

// Menu Items
router.post('/menu', validateMenuItem, asyncHandler(adminController.addMenuItem));
router.put('/menu/:id', validateMenuItem, asyncHandler(adminController.updateMenuItem));
router.delete('/menu/:id', asyncHandler(adminController.deleteMenuItem));

module.exports = router;

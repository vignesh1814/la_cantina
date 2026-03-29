const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getMenu, createItem, updateItem, getOrders, updateOrderStatus } = require('../controllers/owner.controller');
const { validateMenuItem, validateStatusUpdate } = require('../middleware/validate.middleware');

// Middleware to ensure user is stall_owner
const stallOwnerOnly = (req, res, next) => {
  if (req.user?.role !== 'stall_owner') {
    return res.status(403).json({ error: 'Stall Owner access required' });
  }
  next();
};

router.use(auth, stallOwnerOnly);

router.get('/menu', getMenu);
router.post('/menu', validateMenuItem, createItem);
router.put('/menu/:id', validateMenuItem, updateItem);

router.get('/orders', getOrders);
router.put('/orders/:id/status', validateStatusUpdate, updateOrderStatus);

module.exports = router;

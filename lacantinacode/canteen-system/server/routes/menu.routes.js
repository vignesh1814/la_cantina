const express = require('express');
const router  = express.Router();
const menuController = require('../controllers/menu.controller');
const asyncHandler = require('../utils/asyncHandler');

router.get('/',    asyncHandler(menuController.getMenu));
router.get('/:id', asyncHandler(menuController.getMenuItem));

module.exports = router;

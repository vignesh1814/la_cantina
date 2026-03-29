const router = require('express').Router();
const { getMenu } = require('../controllers/menu.controller');
const asyncHandler = require('../utils/asyncHandler');
const auth = require('../middleware/auth.middleware');

router.get('/', asyncHandler(async (req, res, next) => {
  // Optional auth wrapper for includeUnavailable check
  const header = req.headers.authorization;
  if (header) {
    return auth(req, res, () => getMenu(req, res, next));
  }
  return getMenu(req, res, next);
}));

module.exports = router;
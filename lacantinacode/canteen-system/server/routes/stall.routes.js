const router = require('express').Router();
const { getStallMenu } = require('../controllers/stall.controller');

router.get('/:stallId/menu', getStallMenu);

module.exports = router;

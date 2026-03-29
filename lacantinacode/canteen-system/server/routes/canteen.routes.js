const router = require('express').Router();
const { getCanteens, getStallsByCanteen } = require('../controllers/canteen.controller');

router.get('/', getCanteens);
router.get('/:canteenId/stalls', getStallsByCanteen);

module.exports = router;

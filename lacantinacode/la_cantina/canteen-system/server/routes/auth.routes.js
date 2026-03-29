const router = require('express').Router();
const { register, login } = require('../controllers/auth.controller');
const { validateRegister, validateLogin } = require('../middleware/validate.middleware');
const asyncHandler = require('../utils/asyncHandler');

router.post('/register', validateRegister, asyncHandler(register));
router.post('/login', validateLogin, asyncHandler(login));

module.exports = router;
const express = require('express');
const router  = express.Router();
const authController = require('../controllers/auth.controller');
const { validateRegister, validateLogin } = require('../middleware/validate.middleware');
const auth = require('../middleware/auth.middleware');
const asyncHandler = require('../utils/asyncHandler');

router.post('/register', validateRegister, asyncHandler(authController.register));
router.post('/login',    validateLogin,    asyncHandler(authController.login));
router.get('/me',        auth,             asyncHandler(authController.getMe));

module.exports = router;

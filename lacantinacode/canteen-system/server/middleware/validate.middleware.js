const { body, param, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ error: 'Validation failed', details: errors.array() });
  }
  next();
};

exports.validateRegister = [
  body('name').trim().notEmpty().escape().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password')
    .isLength({ min: 8 }).withMessage('Min 8 characters')
    .matches(/[A-Z]/).withMessage('Must contain uppercase letter')
    .matches(/[0-9]/).withMessage('Must contain a digit'),
  validate,
];

exports.validateLogin = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  validate,
];

exports.validateMenuItem = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price >= 0'),
  body('category').isIn(['Meals', 'Snacks', 'Beverages']).withMessage('Invalid Category'),
  body('isAvailable').optional().isBoolean(),
  validate,
];

exports.validateAdminMenuItem = [
  body('name').trim().notEmpty().escape().withMessage('Name is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price >= 0'),
  body('category').isIn(['Meals', 'Snacks', 'Beverages']).withMessage('Invalid Category'),
  body('isAvailable').optional().isBoolean(),
  body('stallId').isMongoId().withMessage('Valid stallId required'),
  validate,
];

exports.validateAddToCart = [
  body('itemId').isMongoId().withMessage('Valid itemId required'),
  body('qty').isInt({ min: 1 }).withMessage('qty must be >= 1'),
  validate,
];

exports.validateUpdateItem = [
  param('itemId').isMongoId(),
  body('qty').isInt({ min: 0 }).withMessage('qty must be >= 0'),
  validate,
];

exports.validateStatusUpdate = [
  param('id').isMongoId(),
  body('status').isIn(['Placed','Preparing','Ready','Delivered']).withMessage('Invalid status'),
  body('estimatedMins').optional().isInt({ min: 0 }),
  validate,
];

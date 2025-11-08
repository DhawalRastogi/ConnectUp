const { body, validationResult } = require('express-validator');

exports.signupValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password too short'),
];

exports.loginValidation = [
  body('email').isEmail(),
  body('password').notEmpty(),
];

exports.profileUpdateValidation = [
  body('bio').optional().isLength({ max: 200 }),
];

exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

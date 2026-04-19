const express = require('express');
const { body } = require('express-validator');
const { verifyVoter, register, login, getMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

// POST /api/auth/verify-voter
router.post(
  '/verify-voter',
  [body('voterId').notEmpty().withMessage('Voter ID is required.').trim()],
  validate,
  verifyVoter
);

// POST /api/auth/register
router.post(
  '/register',
  [
    body('voterId').notEmpty().withMessage('Voter ID is required.').trim(),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters.')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain uppercase, lowercase, and a number.'),
    body('confirmPassword').custom((value, { req }) => {
      if (value !== req.body.password) throw new Error('Passwords do not match.');
      return true;
    }),
  ],
  validate,
  register
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('voterId').notEmpty().withMessage('Voter ID is required.').trim(),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validate,
  login
);

// GET /api/auth/me
router.get('/me', authenticate, getMe);

module.exports = router;

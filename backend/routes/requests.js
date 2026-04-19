const express = require('express');
const { body } = require('express-validator');
const { createRequest, getMyRequests, getAllRequests, reviewRequest } = require('../controllers/requestController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');

const router = express.Router();

// POST /api/requests  (voter)
router.post(
  '/',
  authenticate,
  authorize('voter'),
  [
    body('title').notEmpty().withMessage('Title is required.').trim(),
    body('description').notEmpty().withMessage('Description is required.').trim(),
    body('reason').notEmpty().withMessage('Reason is required.').trim(),
  ],
  validate,
  createRequest
);

// GET /api/requests/my  (voter)
router.get('/my', authenticate, authorize('voter'), getMyRequests);

// GET /api/requests  (admin)
router.get('/', authenticate, authorize('admin'), getAllRequests);

// PUT /api/requests/:id/review  (admin)
router.put(
  '/:id/review',
  authenticate,
  authorize('admin'),
  [
    body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected.'),
    body('reviewNote').optional().trim(),
  ],
  validate,
  reviewRequest
);

module.exports = router;

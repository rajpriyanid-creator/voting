const express = require('express');
const { body } = require('express-validator');
const {
  getElections,
  getElectionById,
  createElection,
  updateElection,
  deleteElection,
} = require('../controllers/electionController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');

const router = express.Router();

// GET /api/elections  (authenticated)
router.get('/', authenticate, getElections);

// GET /api/elections/:id  (authenticated)
router.get('/:id', authenticate, getElectionById);

// POST /api/elections  (admin only)
router.post(
  '/',
  authenticate,
  authorize('admin'),
  [
    body('title').notEmpty().withMessage('Title is required.').trim(),
    body('description').notEmpty().withMessage('Description is required.').trim(),
    body('announcementDate').isISO8601().withMessage('Valid announcement date required.'),
    body('startDate').isISO8601().withMessage('Valid start date required.'),
    body('endDate').isISO8601().withMessage('Valid end date required.'),
    body('candidates').isArray({ min: 2 }).withMessage('At least 2 candidates required.'),
    body('candidates.*.name').notEmpty().withMessage('Each candidate must have a name.'),
  ],
  validate,
  createElection
);

// PUT /api/elections/:id  (admin only)
router.put('/:id', authenticate, authorize('admin'), updateElection);

// DELETE /api/elections/:id  (admin only)
router.delete('/:id', authenticate, authorize('admin'), deleteElection);

module.exports = router;

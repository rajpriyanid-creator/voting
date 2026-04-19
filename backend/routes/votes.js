const express = require('express');
const { body } = require('express-validator');
const { castVote, checkVoteStatus, getMyVotes } = require('../controllers/voteController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');

const router = express.Router();

// POST /api/votes
router.post(
  '/',
  authenticate,
  authorize('voter'),
  [
    body('electionId').notEmpty().withMessage('Election ID is required.').isMongoId().withMessage('Invalid election ID.'),
    body('candidateId').notEmpty().withMessage('Candidate ID is required.').isMongoId().withMessage('Invalid candidate ID.'),
  ],
  validate,
  castVote
);

// GET /api/votes/my
router.get('/my', authenticate, getMyVotes);

// GET /api/votes/check/:electionId
router.get('/check/:electionId', authenticate, checkVoteStatus);

module.exports = router;

const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { sanitizeBody } = require('../middleware/sanitize');
const { createComment, getComments, voteComment, deleteComment } = require('../controllers/commentController');

router.post('/', authenticate, sanitizeBody(['content']), createComment);
router.get('/', authenticate, getComments);
router.post('/:id/vote', authenticate, voteComment);
router.delete('/:id', authenticate, deleteComment);

module.exports = router;

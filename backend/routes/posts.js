const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { sanitizeBody } = require('../middleware/sanitize');
const { postLimiter } = require('../middleware/rateLimiter');
const { createPost, getPosts, getPostById, votePost, deletePost } = require('../controllers/postController');

router.post('/', authenticate, postLimiter, sanitizeBody(['title', 'content']), createPost);
router.get('/', authenticate, getPosts);
router.get('/:id', authenticate, getPostById);
router.post('/:id/vote', authenticate, votePost);
router.delete('/:id', authenticate, deletePost);

module.exports = router;

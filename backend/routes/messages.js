const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { sanitizeBody } = require('../middleware/sanitize');
const { messageLimiter } = require('../middleware/rateLimiter');
const { sendMessage, getMessages, deleteMessage } = require('../controllers/messageController');

router.post('/', authenticate, messageLimiter, sanitizeBody(['content']), sendMessage);
router.get('/', authenticate, getMessages);
router.delete('/:id', authenticate, deleteMessage);

module.exports = router;

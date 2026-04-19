const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { getRoom, getRoomMessages, lockRoomHandler, unlockRoomHandler } = require('../controllers/discussionController');

router.get('/:electionId', authenticate, getRoom);
router.get('/:roomId/messages', authenticate, getRoomMessages);
router.put('/:roomId/lock', authenticate, authorize('admin', 'moderator'), lockRoomHandler);
router.put('/:roomId/unlock', authenticate, authorize('admin', 'moderator'), unlockRoomHandler);

module.exports = router;

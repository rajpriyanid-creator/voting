const DiscussionRoom = require('../models/DiscussionRoom');
const Message = require('../models/Message');
const ModerationAction = require('../models/ModerationAction');
const { lockRoom, unlockRoom } = require('../services/discussionService');
const { emitToRoom } = require('../services/socketService');

// GET /api/discussions/:electionId
const getRoom = async (req, res) => {
  try {
    const room = await DiscussionRoom.findOne({ election: req.params.electionId })
      .populate('pinnedPosts');
    if (!room) return res.status(404).json({ success: false, message: 'Discussion room not found.' });
    return res.json({ success: true, data: room });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/discussions/:roomId/messages
const getRoomMessages = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const messages = await Message.find({ room: req.params.roomId, isDeleted: false })
      .populate('sender', 'firstName lastName voterId avatarColor role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    const total = await Message.countDocuments({ room: req.params.roomId, isDeleted: false });
    return res.json({ success: true, data: messages.reverse(), pagination: { total, page: Number(page) } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/discussions/:roomId/lock
const lockRoomHandler = async (req, res) => {
  try {
    const room = await lockRoom(req.params.roomId);
    await ModerationAction.create({
      moderator: req.user._id, actionType: 'lock_room',
      targetType: 'room', targetId: req.params.roomId,
    });
    emitToRoom(req.params.roomId, 'room:locked', { roomId: req.params.roomId });
    return res.json({ success: true, message: 'Room locked.', data: room });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/discussions/:roomId/unlock
const unlockRoomHandler = async (req, res) => {
  try {
    const room = await unlockRoom(req.params.roomId);
    await ModerationAction.create({
      moderator: req.user._id, actionType: 'unlock_room',
      targetType: 'room', targetId: req.params.roomId,
    });
    emitToRoom(req.params.roomId, 'room:unlocked', { roomId: req.params.roomId });
    return res.json({ success: true, message: 'Room unlocked.', data: room });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getRoom, getRoomMessages, lockRoomHandler, unlockRoomHandler };

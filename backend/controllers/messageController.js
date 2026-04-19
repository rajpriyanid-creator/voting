const Message = require('../models/Message');
const DiscussionRoom = require('../models/DiscussionRoom');
const { emitToRoom } = require('../services/socketService');

// POST /api/messages
const sendMessage = async (req, res) => {
  try {
    const { roomId, content, type = 'text' } = req.body;
    const room = await DiscussionRoom.findById(roomId);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found.' });
    if (room.isLocked) return res.status(403).json({ success: false, message: 'This chat is locked.' });

    const message = new Message({ room: roomId, sender: req.user._id, content, type });
    await message.save();

    await DiscussionRoom.findByIdAndUpdate(roomId, { $inc: { messageCount: 1 } });

    const populated = await Message.findById(message._id)
      .populate('sender', 'firstName lastName voterId avatarColor role');

    emitToRoom(roomId, 'new:message', populated);

    return res.status(201).json({ success: true, data: populated });
  } catch (err) {
    console.error('sendMessage error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/messages?room=X
const getMessages = async (req, res) => {
  try {
    const { room, page = 1, limit = 50 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const messages = await Message.find({ room, isDeleted: false })
      .populate('sender', 'firstName lastName voterId avatarColor role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    const total = await Message.countDocuments({ room, isDeleted: false });
    return res.json({ success: true, data: messages.reverse(), pagination: { total, page: Number(page) } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// DELETE /api/messages/:id
const deleteMessage = async (req, res) => {
  try {
    const msg = await Message.findById(req.params.id);
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found.' });
    if (msg.sender.toString() !== req.user._id.toString() && req.user.role === 'voter') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    msg.isDeleted = true;
    await msg.save();
    emitToRoom(msg.room.toString(), 'message:deleted', { messageId: msg._id });
    return res.json({ success: true, message: 'Message deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { sendMessage, getMessages, deleteMessage };

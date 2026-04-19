const mongoose = require('mongoose');

const moderationActionSchema = new mongoose.Schema(
  {
    moderator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actionType: {
      type: String,
      enum: ['delete_post', 'delete_comment', 'delete_message', 'lock_room', 'unlock_room', 'pin_post', 'unpin_post', 'warn_user', 'ban_user', 'unban_user', 'review_report'],
      required: true,
    },
    targetType: {
      type: String,
      enum: ['post', 'comment', 'message', 'room', 'user', 'report'],
    },
    targetId: { type: mongoose.Schema.Types.ObjectId },
    reason: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ModerationAction', moderationActionSchema);

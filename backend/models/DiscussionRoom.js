const mongoose = require('mongoose');

const discussionRoomSchema = new mongoose.Schema(
  {
    election: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Election',
      required: true,
      unique: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    isLocked: { type: Boolean, default: false },
    pinnedPosts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],
    postCount: { type: Number, default: 0 },
    messageCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

discussionRoomSchema.index({ election: 1 });

module.exports = mongoose.model('DiscussionRoom', discussionRoomSchema);

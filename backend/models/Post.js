const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DiscussionRoom',
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 300 },
    content: { type: String, required: true, trim: true, maxlength: 10000 },
    type: {
      type: String,
      enum: ['discussion', 'announcement', 'poll'],
      default: 'discussion',
    },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    score: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    isPinned: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    attachments: [{ type: String }],
  },
  { timestamps: true }
);

postSchema.index({ room: 1, createdAt: -1 });
postSchema.index({ room: 1, score: -1 });
postSchema.index({ title: 'text', content: 'text' });

// Compute score before save
postSchema.pre('save', function (next) {
  this.score = this.upvotes.length - this.downvotes.length;
  next();
});

module.exports = mongoose.model('Post', postSchema);

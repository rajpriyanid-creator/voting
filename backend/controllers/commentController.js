const Comment = require('../models/Comment');
const Post = require('../models/Post');
const { emitToRoom } = require('../services/socketService');

// POST /api/comments
const createComment = async (req, res) => {
  try {
    const { postId, content, parentComment = null } = req.body;
    const post = await Post.findById(postId);
    if (!post || post.isDeleted) return res.status(404).json({ success: false, message: 'Post not found.' });

    const comment = new Comment({
      post: postId,
      author: req.user._id,
      content,
      parentComment,
    });
    await comment.save();

    await Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } });

    const populated = await Comment.findById(comment._id)
      .populate('author', 'firstName lastName voterId avatarColor role reputation');

    // Emit via the room the post belongs to
    const room = post.room.toString();
    emitToRoom(room, 'new:comment', { postId, comment: populated });

    return res.status(201).json({ success: true, data: populated });
  } catch (err) {
    console.error('createComment error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/comments?post=X
const getComments = async (req, res) => {
  try {
    const { post, page = 1, limit = 50 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const comments = await Comment.find({ post, isDeleted: false })
      .populate('author', 'firstName lastName voterId avatarColor role reputation')
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(Number(limit));
    const total = await Comment.countDocuments({ post, isDeleted: false });
    return res.json({ success: true, data: comments, pagination: { total, page: Number(page) } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST /api/comments/:id/vote
const voteComment = async (req, res) => {
  try {
    const { direction } = req.body;
    const comment = await Comment.findById(req.params.id);
    if (!comment || comment.isDeleted) return res.status(404).json({ success: false, message: 'Comment not found.' });
    const userId = req.user._id;

    if (direction === 'up') {
      comment.downvotes.pull(userId);
      if (comment.upvotes.includes(userId)) { comment.upvotes.pull(userId); }
      else { comment.upvotes.push(userId); }
    } else {
      comment.upvotes.pull(userId);
      if (comment.downvotes.includes(userId)) { comment.downvotes.pull(userId); }
      else { comment.downvotes.push(userId); }
    }
    await comment.save();
    return res.json({ success: true, data: { score: comment.score } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// DELETE /api/comments/:id
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found.' });
    if (comment.author.toString() !== req.user._id.toString() && req.user.role === 'voter') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    comment.isDeleted = true;
    await comment.save();
    return res.json({ success: true, message: 'Comment deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { createComment, getComments, voteComment, deleteComment };

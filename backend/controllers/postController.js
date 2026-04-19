const Post = require('../models/Post');
const DiscussionRoom = require('../models/DiscussionRoom');
const { emitToRoom } = require('../services/socketService');

// POST /api/posts
const createPost = async (req, res) => {
  try {
    const { roomId, title, content, type = 'discussion' } = req.body;
    const room = await DiscussionRoom.findById(roomId);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found.' });
    if (room.isLocked) return res.status(403).json({ success: false, message: 'This discussion is locked.' });

    const post = new Post({ room: roomId, author: req.user._id, title, content, type });
    await post.save();

    await DiscussionRoom.findByIdAndUpdate(roomId, { $inc: { postCount: 1 } });

    const populated = await Post.findById(post._id)
      .populate('author', 'firstName lastName voterId avatarColor role reputation');

    emitToRoom(roomId, 'new:post', populated);
    return res.status(201).json({ success: true, data: populated });
  } catch (err) {
    console.error('createPost error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/posts
const getPosts = async (req, res) => {
  try {
    const { room, sort = 'newest', search, page = 1, limit = 20 } = req.query;
    const filter = { room, isDeleted: false };
    if (search) filter.$text = { $search: search };

    let sortOption = { createdAt: -1 };
    if (sort === 'top') sortOption = { score: -1, createdAt: -1 };
    if (sort === 'trending') sortOption = { commentCount: -1, score: -1, createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const posts = await Post.find(filter)
      .populate('author', 'firstName lastName voterId avatarColor role reputation')
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    const total = await Post.countDocuments(filter);
    return res.json({ success: true, data: posts, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/posts/:id
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'firstName lastName voterId avatarColor role reputation');
    if (!post || post.isDeleted) return res.status(404).json({ success: false, message: 'Post not found.' });
    return res.json({ success: true, data: post });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST /api/posts/:id/vote
const votePost = async (req, res) => {
  try {
    const { direction } = req.body; // 'up' or 'down'
    const post = await Post.findById(req.params.id);
    if (!post || post.isDeleted) return res.status(404).json({ success: false, message: 'Post not found.' });
    const userId = req.user._id;

    if (direction === 'up') {
      post.downvotes.pull(userId);
      if (post.upvotes.includes(userId)) {
        post.upvotes.pull(userId); // toggle off
      } else {
        post.upvotes.push(userId);
      }
    } else if (direction === 'down') {
      post.upvotes.pull(userId);
      if (post.downvotes.includes(userId)) {
        post.downvotes.pull(userId); // toggle off
      } else {
        post.downvotes.push(userId);
      }
    }

    await post.save();
    return res.json({ success: true, data: { score: post.score, upvotes: post.upvotes.length, downvotes: post.downvotes.length } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// DELETE /api/posts/:id
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
    if (post.author.toString() !== req.user._id.toString() && req.user.role === 'voter') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    post.isDeleted = true;
    await post.save();
    return res.json({ success: true, message: 'Post deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { createPost, getPosts, getPostById, votePost, deletePost };

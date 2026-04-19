const User = require('../models/User');
const Election = require('../models/Election');
const ElectionRequest = require('../models/ElectionRequest');
const Vote = require('../models/Vote');
const AuditLog = require('../models/AuditLog');
const DiscussionRoom = require('../models/DiscussionRoom');
const Post = require('../models/Post');
const Message = require('../models/Message');
const Report = require('../models/Report');
const ModerationAction = require('../models/ModerationAction');

// GET /api/admin/stats
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalVoters, totalElections, totalRequests, totalVotes,
      pendingRequests, activeElections,
      totalRooms, totalPosts, totalMessages, pendingReports,
    ] = await Promise.all([
      User.countDocuments({ role: 'voter' }),
      Election.countDocuments(),
      ElectionRequest.countDocuments(),
      Vote.countDocuments(),
      ElectionRequest.countDocuments({ status: 'pending' }),
      Election.countDocuments({ status: 'active' }),
      DiscussionRoom.countDocuments(),
      Post.countDocuments({ isDeleted: false }),
      Message.countDocuments({ isDeleted: false }),
      Report.countDocuments({ status: 'pending' }),
    ]);

    const recentActivity = await AuditLog.find()
      .populate('actor', 'firstName lastName voterId role')
      .sort({ createdAt: -1 })
      .limit(10);

    const recentModActions = await ModerationAction.find()
      .populate('moderator', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(5);

    // Election participation data
    const elections = await Election.find({ status: { $in: ['active', 'completed'] } })
      .select('title totalVotes status')
      .sort({ createdAt: -1 })
      .limit(10);

    return res.status(200).json({
      success: true,
      data: {
        totalVoters,
        totalElections,
        totalRequests,
        totalVotes,
        pendingRequests,
        activeElections,
        totalRooms,
        totalPosts,
        totalMessages,
        pendingReports,
        recentActivity,
        recentModActions,
        electionParticipation: elections,
      },
    });
  } catch (error) {
    console.error('getDashboardStats error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const { search, role } = req.query;
    const filter = {};
    if (role && role !== 'all') filter.role = role;
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { voterId: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: users });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/admin/users/:id/toggle
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot deactivate admin.' });

    user.isActive = !user.isActive;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'}.`,
      data: user,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/admin/users/:id/role
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['voter', 'moderator'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role.' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot change admin role.' });

    user.role = role;
    await user.save();
    return res.json({ success: true, message: `Role updated to ${role}.`, data: user });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/admin/audit-logs
const getAuditLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const logs = await AuditLog.find()
      .populate('actor', 'firstName lastName voterId role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await AuditLog.countDocuments();

    return res.status(200).json({
      success: true,
      data: logs,
      pagination: { total, page: Number(page), limit: Number(limit) },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getDashboardStats, getAllUsers, toggleUserStatus, updateUserRole, getAuditLogs };

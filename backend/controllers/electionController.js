const Election = require('../models/Election');
const Vote = require('../models/Vote');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const { createRoomForElection } = require('../services/discussionService');
const { emitToAll } = require('../services/socketService');
const { notify } = require('../services/notificationService');
const User = require('../models/User');

// GET /api/elections
const getElections = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const elections = await Election.find(filter)
      .populate('createdBy', 'firstName lastName')
      .sort({ announcementDate: -1 })
      .skip(skip)
      .limit(Number(limit));

    // Compute live status for each
    const updated = elections.map((e) => {
      const computed = e.computeStatus();
      if (e.status !== computed && e.status !== 'cancelled') {
        e.status = computed;
        e.save().catch(() => {});
      }
      return e;
    });

    const total = await Election.countDocuments(filter);

    return res.status(200).json({
      success: true,
      data: updated,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('getElections error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/elections/:id
const getElectionById = async (req, res) => {
  try {
    const election = await Election.findById(req.params.id).populate('createdBy', 'firstName lastName');
    if (!election) {
      return res.status(404).json({ success: false, message: 'Election not found.' });
    }

    // Compute live status
    const computed = election.computeStatus();
    if (election.status !== computed && election.status !== 'cancelled') {
      election.status = computed;
      await election.save();
    }

    // Check if current user has voted
    let hasVoted = false;
    let myVote = null;
    if (req.user) {
      const vote = await Vote.findOne({ voter: req.user._id, election: election._id });
      hasVoted = !!vote;
      if (vote) myVote = vote.candidateId;
    }

    return res.status(200).json({ success: true, data: { election, hasVoted, myVote } });
  } catch (error) {
    console.error('getElectionById error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST /api/elections  (admin only)
const createElection = async (req, res) => {
  try {
    const { title, description, announcementDate, startDate, endDate, eligibilityCriteria, constituency, candidates } = req.body;

    if (new Date(startDate) >= new Date(endDate)) {
      return res.status(400).json({ success: false, message: 'Start date must be before end date.' });
    }

    const election = new Election({
      title,
      description,
      announcementDate,
      startDate,
      endDate,
      eligibilityCriteria,
      constituency,
      candidates,
      createdBy: req.user._id,
      status: 'draft',
    });

    await election.save();

    await AuditLog.create({
      actor: req.user._id,
      actorRole: 'admin',
      action: 'ELECTION_CREATED',
      resource: 'Election',
      resourceId: election._id,
      status: 'success',
    });

    return res.status(201).json({ success: true, message: 'Election created.', data: election });
  } catch (error) {
    console.error('createElection error:', error);
    return res.status(500).json({ success: false, message: 'Server error creating election.' });
  }
};

// PUT /api/elections/:id  (admin only)
const updateElection = async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) return res.status(404).json({ success: false, message: 'Election not found.' });

    // Recompute status before checking edit restriction
    const computed = election.computeStatus();
    if (election.status !== computed && election.status !== 'cancelled') {
      election.status = computed;
    }
    // Only block edits on truly active elections (allow admin to update status manually)
    const isStatusOnlyUpdate = req.body.status && Object.keys(req.body).length === 1;
    if (election.status === 'active' && !isStatusOnlyUpdate) {
      return res.status(400).json({ success: false, message: 'Cannot edit an active election. Cancel it first.' });
    }

    const allowed = ['title', 'description', 'announcementDate', 'startDate', 'endDate', 'eligibilityCriteria', 'constituency', 'candidates', 'status'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) election[field] = req.body[field];
    });

    await election.save();

    // Auto-create discussion room when status changes to announced
    if (election.status === 'announced' && !election.discussionRoom) {
      await createRoomForElection(election);
      // Notify all voters
      const voters = await User.find({ role: 'voter', isActive: true }).select('_id');
      for (const v of voters) {
        notify(v._id, {
          title: 'New Election Announced',
          message: `"${election.title}" has been announced. Join the discussion!`,
          type: 'election',
          link: `/elections/${election._id}`,
        }).catch(() => {});
      }
      emitToAll('election:announced', { electionId: election._id, title: election.title });
    }

    await AuditLog.create({
      actor: req.user._id,
      actorRole: 'admin',
      action: 'ELECTION_UPDATED',
      resource: 'Election',
      resourceId: election._id,
      status: 'success',
    });

    return res.status(200).json({ success: true, message: 'Election updated.', data: election });
  } catch (error) {
    console.error('updateElection error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// DELETE /api/elections/:id  (admin only)
const deleteElection = async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) return res.status(404).json({ success: false, message: 'Election not found.' });

    if (election.status === 'active') {
      return res.status(400).json({ success: false, message: 'Cannot delete an active election.' });
    }

    await election.deleteOne();

    await AuditLog.create({
      actor: req.user._id,
      actorRole: 'admin',
      action: 'ELECTION_DELETED',
      resource: 'Election',
      resourceId: election._id,
      status: 'success',
    });

    return res.status(200).json({ success: true, message: 'Election deleted.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getElections, getElectionById, createElection, updateElection, deleteElection };

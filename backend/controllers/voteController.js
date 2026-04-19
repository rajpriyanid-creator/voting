const Vote = require('../models/Vote');
const Election = require('../models/Election');
const AuditLog = require('../models/AuditLog');

// POST /api/votes
const castVote = async (req, res) => {
  try {
    const { electionId, candidateId } = req.body;
    const voterId = req.user._id;

    // Fetch election
    const election = await Election.findById(electionId);
    if (!election) {
      return res.status(404).json({ success: false, message: 'Election not found.' });
    }

    // Date guard
    const now = new Date();
    if (now < new Date(election.startDate)) {
      return res.status(400).json({ success: false, message: 'Voting has not started yet.' });
    }
    if (now > new Date(election.endDate)) {
      return res.status(400).json({ success: false, message: 'Voting period has ended.' });
    }

    // Status guard
    const status = election.computeStatus();
    if (status !== 'active') {
      return res.status(400).json({ success: false, message: `Election is not active. Current status: ${status}.` });
    }

    // Validate candidate exists
    const candidate = election.candidates.id(candidateId);
    if (!candidate) {
      return res.status(400).json({ success: false, message: 'Invalid candidate ID.' });
    }

    // Check duplicate vote
    const existing = await Vote.findOne({ voter: voterId, election: electionId });
    if (existing) {
      return res.status(409).json({ success: false, message: 'You have already voted in this election.' });
    }

    // Save vote
    const vote = new Vote({
      voter: voterId,
      election: electionId,
      candidateId,
      ipAddress: req.ip,
    });
    await vote.save();

    // Increment candidate vote count atomically
    await Election.findOneAndUpdate(
      { _id: electionId, 'candidates._id': candidateId },
      { $inc: { 'candidates.$.voteCount': 1, totalVotes: 1 } }
    );

    await AuditLog.create({
      actor: voterId,
      actorRole: 'voter',
      action: 'VOTE_CAST',
      resource: 'Vote',
      resourceId: vote._id,
      details: { electionId, candidateId },
      status: 'success',
    });

    return res.status(201).json({ success: true, message: 'Vote cast successfully!' });
  } catch (error) {
    console.error('castVote error:', error);
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'You have already voted in this election.' });
    }
    return res.status(500).json({ success: false, message: 'Server error while casting vote.' });
  }
};

// GET /api/votes/check/:electionId
const checkVoteStatus = async (req, res) => {
  try {
    const vote = await Vote.findOne({ voter: req.user._id, election: req.params.electionId });
    return res.status(200).json({ success: true, hasVoted: !!vote, candidateId: vote?.candidateId });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/votes/my
const getMyVotes = async (req, res) => {
  try {
    const votes = await Vote.find({ voter: req.user._id }).populate('election', 'title status startDate endDate');
    return res.status(200).json({ success: true, data: votes });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { castVote, checkVoteStatus, getMyVotes };

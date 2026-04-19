const ElectionRequest = require('../models/ElectionRequest');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

// POST /api/requests  (voter)
const createRequest = async (req, res) => {
  try {
    const { title, description, reason, proposedStartDate, proposedEndDate, constituency } = req.body;

    const request = new ElectionRequest({
      requestedBy: req.user._id,
      title,
      description,
      reason,
      proposedStartDate,
      proposedEndDate,
      constituency,
    });

    await request.save();

    await AuditLog.create({
      actor: req.user._id,
      actorRole: 'voter',
      action: 'ELECTION_REQUEST_CREATED',
      resource: 'ElectionRequest',
      resourceId: request._id,
      status: 'success',
    });

    return res.status(201).json({ success: true, message: 'Election request submitted.', data: request });
  } catch (error) {
    console.error('createRequest error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/requests/my  (voter)
const getMyRequests = async (req, res) => {
  try {
    const requests = await ElectionRequest.find({ requestedBy: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: requests });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/requests  (admin)
const getAllRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const requests = await ElectionRequest.find(filter)
      .populate('requestedBy', 'firstName lastName voterId constituency')
      .populate('reviewedBy', 'firstName lastName')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: requests });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/requests/:id/review  (admin)
const reviewRequest = async (req, res) => {
  try {
    const { status, reviewNote } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be "approved" or "rejected".' });
    }

    const request = await ElectionRequest.findById(req.params.id).populate('requestedBy', 'firstName lastName');
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });

    if (request.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Request already reviewed.' });
    }

    request.status = status;
    request.reviewedBy = req.user._id;
    request.reviewNote = reviewNote || '';
    request.reviewedAt = new Date();
    await request.save();

    // Notify the voter
    await Notification.create({
      recipient: request.requestedBy._id,
      title: `Election Request ${status === 'approved' ? 'Approved' : 'Rejected'}`,
      message: `Your election request "${request.title}" has been ${status}.${reviewNote ? ` Note: ${reviewNote}` : ''}`,
      type: status === 'approved' ? 'success' : 'warning',
      link: '/request',
    });

    await AuditLog.create({
      actor: req.user._id,
      actorRole: 'admin',
      action: `REQUEST_${status.toUpperCase()}`,
      resource: 'ElectionRequest',
      resourceId: request._id,
      status: 'success',
    });

    return res.status(200).json({ success: true, message: `Request ${status}.`, data: request });
  } catch (error) {
    console.error('reviewRequest error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { createRequest, getMyRequests, getAllRequests, reviewRequest };

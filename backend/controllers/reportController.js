const Report = require('../models/Report');
const { reviewReport } = require('../services/moderationService');

// POST /api/reports
const createReport = async (req, res) => {
  try {
    const { targetType, targetId, reason, description } = req.body;
    const existing = await Report.findOne({ reporter: req.user._id, targetType, targetId, status: 'pending' });
    if (existing) return res.status(409).json({ success: false, message: 'You already reported this content.' });

    const report = new Report({ reporter: req.user._id, targetType, targetId, reason, description });
    await report.save();
    return res.status(201).json({ success: true, message: 'Report submitted.', data: report });
  } catch (err) {
    console.error('createReport error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/reports
const getReports = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const skip = (Number(page) - 1) * Number(limit);
    const reports = await Report.find(filter)
      .populate('reporter', 'firstName lastName voterId')
      .populate('reviewedBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    const total = await Report.countDocuments(filter);
    return res.json({ success: true, data: reports, pagination: { total, page: Number(page) } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/reports/:id/review
const reviewReportHandler = async (req, res) => {
  try {
    const report = await reviewReport(req.params.id, req.user._id, req.body);
    return res.json({ success: true, message: 'Report reviewed.', data: report });
  } catch (err) {
    console.error('reviewReport error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Server error.' });
  }
};

module.exports = { createReport, getReports, reviewReportHandler };

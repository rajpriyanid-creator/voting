const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { createReport, getReports, reviewReportHandler } = require('../controllers/reportController');

router.post('/', authenticate, createReport);
router.get('/', authenticate, authorize('admin', 'moderator'), getReports);
router.put('/:id/review', authenticate, authorize('admin', 'moderator'), reviewReportHandler);

module.exports = router;

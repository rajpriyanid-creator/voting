const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { getDashboardStats, getAllUsers, toggleUserStatus, updateUserRole, getAuditLogs } = require('../controllers/adminController');

router.use(authenticate, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/toggle', toggleUserStatus);
router.put('/users/:id/role', updateUserRole);
router.get('/audit-logs', getAuditLogs);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  suspendUser,
  activateUser,
  getAuditLogs,
  getSystemConfig,
  updateSystemConfig,
  exportTickets
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('Admin'));

router.put('/users/:id/suspend', suspendUser);
router.put('/users/:id/activate', activateUser);
router.get('/logs', getAuditLogs);
router.get('/config', getSystemConfig);
router.put('/config', updateSystemConfig);
router.get('/export/tickets', exportTickets);

module.exports = router;

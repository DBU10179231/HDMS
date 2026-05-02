const User = require('../models/User');
const Ticket = require('../models/Ticket');
const AuditLog = require('../models/AuditLog');
const SystemConfig = require('../models/SystemConfig');
const Branch = require('../models/Branch');

// @desc    Suspend user
// @route   PUT /api/admin/users/:id/suspend
// @access  Private (Admin)
const suspendUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.status = 'Suspended';
    await user.save();

    await AuditLog.create({
      user: req.user._id,
      action: 'SUSPEND_USER',
      targetType: 'User',
      targetId: user._id,
      details: `User ${user.username} suspended.`
    });

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Activate user
// @route   PUT /api/admin/users/:id/activate
// @access  Private (Admin)
const activateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.status = 'Active';
    await user.save();

    await AuditLog.create({
      user: req.user._id,
      action: 'ACTIVATE_USER',
      targetType: 'User',
      targetId: user._id,
      details: `User ${user.username} activated.`
    });

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all audit logs
// @route   GET /api/admin/logs
// @access  Private (Admin)
const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate('user', 'name role')
      .sort({ createdAt: -1 })
      .limit(100);
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get system config
// @route   GET /api/admin/config
// @access  Private (Admin)
const getSystemConfig = async (req, res) => {
  try {
    let config = await SystemConfig.findOne();
    if (!config) {
      config = await SystemConfig.create({});
    }
    res.status(200).json(config);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update system config
// @route   PUT /api/admin/config
// @access  Private (Admin)
const updateSystemConfig = async (req, res) => {
  try {
    let config = await SystemConfig.findOne();
    if (!config) {
      config = new SystemConfig(req.body);
    } else {
      Object.assign(config, req.body);
    }
    config.updatedAt = Date.now();
    await config.save();
    res.status(200).json(config);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Export tickets to CSV
// @route   GET /api/admin/export/tickets
// @access  Private (Admin)
const exportTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find().populate('createdBy', 'name email').populate('assignedTo', 'name');
    
    // Simple CSV generation
    const header = 'ID,Title,Category,Priority,Status,CreatedBy,AssignedTo,Date\n';
    const rows = tickets.map(t => [
      t._id,
      `"${t.title.replace(/"/g, '""')}"`,
      t.category,
      t.priority,
      t.status,
      t.createdBy?.name || 'N/A',
      t.assignedTo?.name || 'N/A',
      t.createdAt.toISOString()
    ].join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=tickets.csv');
    res.status(200).send(header + rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  suspendUser,
  activateUser,
  getAuditLogs,
  getSystemConfig,
  updateSystemConfig,
  exportTickets
};

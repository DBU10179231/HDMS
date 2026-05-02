const Ticket = require('../models/Ticket');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { createNotification } = require('./notificationController');

const SystemConfig = require('../models/SystemConfig');

// @desc    Get tickets
// @route   GET /api/tickets
// @access  Private
const getTickets = async (req, res, next) => {
  try {
    const config = await SystemConfig.findOne();
    const slaRules = config?.slaRules || { High: 2, Medium: 24, Low: 72 };

    let tickets;

    if (req.user.role === 'Admin' || req.user.role === 'SubAdmin') {
      tickets = await Ticket.find().populate('createdBy', 'name email').populate('assignedTo', 'name role');
    } else if (req.user.role === 'Resolver') {
      tickets = await Ticket.find({ assignedTo: req.user._id }).populate('createdBy', 'name email').populate('assignedTo', 'name');
    } else {
      tickets = await Ticket.find({ createdBy: req.user._id }).populate('assignedTo', 'name');
    }

    // Dynamic SLA breach check
    const processedTickets = tickets.map(t => {
      const ticketObj = t.toObject();
      if (['Open', 'Assigned', 'In Progress'].includes(t.status)) {
        const hoursSinceCreation = (Date.now() - new Date(t.createdAt)) / (1000 * 60 * 60);
        const limit = slaRules[t.priority] || 72;
        ticketObj.slaBreach = hoursSinceCreation > limit;
      }
      return ticketObj;
    });

    res.status(200).json(processedTickets);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single ticket
// @route   GET /api/tickets/:id
// @access  Private
const getTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('createdBy', 'name email avatar')
      .populate('assignedTo', 'name role avatar')
      .populate('subAdmin', 'name');

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    if (req.user.role === 'User' && ticket.createdBy._id.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.status(200).json(ticket);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new ticket (with auto-assignment)
// @route   POST /api/tickets
// @access  Private
const createTicket = async (req, res, next) => {
  try {
    console.log('STUBBED CREATE TICKET CALLED');
    return res.status(201).json({ message: 'Stubbed success' });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign/Reassign ticket
// @route   PUT /api/tickets/:id/assign
// @access  Private (Admin, SubAdmin)
const assignTicket = async (req, res) => {
  try {
    const { resolverId } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    ticket.assignedTo = resolverId;
    ticket.status = 'Assigned';
    await ticket.save();

    await createNotification(resolverId, 'Ticket Assigned', `You have been manually assigned to Ticket #${ticket._id.toString().slice(-6)}.`, 'info', `/resolver/tickets/${ticket._id}`);

    await AuditLog.create({
      user: req.user._id,
      action: 'ASSIGN_TICKET',
      targetType: 'Ticket',
      targetId: ticket._id,
      details: `Ticket assigned to resolver ${resolverId}.`
    });

    res.status(200).json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit solution
// @route   PUT /api/tickets/:id/solve
// @access  Private (Resolver)
const submitSolution = async (req, res) => {
  try {
    const { explanation, actionTaken, attachments } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    ticket.solution = {
      explanation,
      actionTaken,
      attachments: attachments || [],
      submittedAt: Date.now(),
      userApproved: false
    };
    ticket.status = 'Resolved';
    await ticket.save();

    await createNotification(ticket.createdBy, 'Solution Provided', `A solution has been provided for Ticket #${ticket._id.toString().slice(-6)}. Please review.`, 'success', `/user/tickets/${ticket._id}`);

    res.status(200).json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Respond to solution (Approve/Reject)
// @route   PUT /api/tickets/:id/respond
// @access  Private (User)
const respondToSolution = async (req, res) => {
  try {
    const { approved, comment } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    if (approved) {
      ticket.status = 'Closed';
      ticket.solution.userApproved = true;
      await createNotification(ticket.assignedTo, 'Solution Approved', `The user has approved your solution for Ticket #${ticket._id.toString().slice(-6)}.`, 'success');
    } else {
      ticket.status = 'In Progress'; // Reopen
      // Add a message explaining why it was rejected
      await AuditLog.create({
        user: req.user._id,
        action: 'REJECT_SOLUTION',
        targetType: 'Ticket',
        targetId: ticket._id,
        details: comment
      });
      await createNotification(ticket.assignedTo, 'Solution Rejected', `The user rejected the solution for Ticket #${ticket._id.toString().slice(-6)}. Reason: ${comment}`, 'warning');
    }

    await ticket.save();
    res.status(200).json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Escalate ticket
// @route   PUT /api/tickets/:id/escalate
// @access  Private (Resolver, SubAdmin)
const escalateTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    ticket.status = 'Escalated';
    ticket.escalationLevel += 1;
    
    // Notify all SubAdmins
    const subAdmins = await User.find({ role: 'SubAdmin' });
    for (const sa of subAdmins) {
      await createNotification(sa._id, 'Ticket Escalated', `Ticket #${ticket._id.toString().slice(-6)} has been escalated.`, 'warning', `/subadmin/tickets/${ticket._id}`);
    }

    await ticket.save();
    res.status(200).json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Redirect ticket (Horizontal movement)
// @route   PUT /api/tickets/:id/redirect
// @access  Private (SubAdmin)
const redirectTicket = async (req, res) => {
  try {
    const { newResolverId } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    const oldResolver = ticket.assignedTo;
    ticket.assignedTo = newResolverId;
    
    await createNotification(newResolverId, 'Ticket Redirected', `Ticket #${ticket._id.toString().slice(-6)} has been redirected to you.`, 'info');
    if (oldResolver) {
      await createNotification(oldResolver, 'Ticket Removed', `Ticket #${ticket._id.toString().slice(-6)} has been moved to another resolver.`, 'info');
    }

    await ticket.save();
    res.status(200).json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add feedback
// @route   POST /api/tickets/:id/feedback
// @access  Private (User)
const addFeedback = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    ticket.feedback = {
      rating,
      comment,
      createdAt: Date.now()
    };
    await ticket.save();

    res.status(200).json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getTickets,
  getTicket,
  createTicket,
  assignTicket,
  submitSolution,
  respondToSolution,
  escalateTicket,
  redirectTicket,
  addFeedback
};

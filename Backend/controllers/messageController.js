const Message = require('../models/Message');
const Ticket = require('../models/Ticket');
const AuditLog = require('../models/AuditLog');

// @desc    Get messages for a ticket
// @route   GET /api/messages/:ticketId
// @access  Private
const getMessages = async (req, res) => {
  try {
    const { ticketId } = req.params;
    
    // Authorization check: User can only see their own ticket's messages
    // Resolvers, SubAdmins, Admins can see all messages of tickets they have access to
    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    if (req.user.role === 'User' && ticket.createdBy.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to view these messages' });
    }

    const messages = await Message.find({ ticket: ticketId })
      .populate('sender', 'name role avatar')
      .sort({ createdAt: 1 });

    // Filter out internal messages for regular users
    const filteredMessages = req.user.role === 'User' 
      ? messages.filter(msg => !msg.isInternal)
      : messages;

    res.status(200).json(filteredMessages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add message to ticket
// @route   POST /api/messages
// @access  Private
const addMessage = async (req, res) => {
  try {
    const { ticketId, text, attachments, isInternal } = req.body;

    if (!ticketId || !text) {
      return res.status(400).json({ message: 'Please add all required fields' });
    }

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Only Resolvers/SubAdmins/Admins can send internal messages
    const internal = (req.user.role !== 'User') && isInternal;

    const message = await Message.create({
      ticket: ticketId,
      sender: req.user._id,
      text,
      attachments: attachments || [],
      isInternal: internal
    });

    // Update ticket's updatedAt
    ticket.updatedAt = Date.now();
    await ticket.save();

    const populatedMessage = await message.populate('sender', 'name role avatar');

    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMessages,
  addMessage
};

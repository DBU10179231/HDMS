const express = require('express');
const router = express.Router();
const {
  getTickets,
  getTicket,
  createTicket,
  assignTicket,
  submitSolution,
  respondToSolution,
  escalateTicket,
  redirectTicket,
  addFeedback
} = require('../controllers/ticketController');
const { protect, authorize } = require('../middleware/authMiddleware');

const upload = require('../middleware/uploadMiddleware');

router.use(protect);

router.post('/upload', upload.array('files'), (req, res) => {
  const paths = req.files.map(file => `/uploads/${file.filename}`);
  res.status(200).json({ paths });
});

router.route('/')
  .get(getTickets)
  .post(createTicket);

router.route('/:id')
  .get(getTicket);

router.put('/:id/assign', authorize('Admin', 'SubAdmin'), assignTicket);
router.put('/:id/solve', authorize('Resolver'), submitSolution);
router.put('/:id/respond', authorize('User'), respondToSolution);
router.put('/:id/escalate', authorize('Resolver', 'SubAdmin'), escalateTicket);
router.put('/:id/redirect', authorize('SubAdmin'), redirectTicket);
router.post('/:id/feedback', authorize('User'), addFeedback);

module.exports = router;

const express = require('express');
const router = express.Router();
const { getMessages, addMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/:ticketId', getMessages);
router.post('/', addMessage);

module.exports = router;

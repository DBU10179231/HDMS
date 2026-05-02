const express = require('express');
const router = express.Router();
const { getUsers, getResolvers, updateUser, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes require protection
router.use(protect);

router.get('/', authorize('Admin', 'SubAdmin'), getUsers);
router.get('/resolvers', authorize('Admin', 'SubAdmin'), getResolvers);
router.put('/:id', authorize('Admin'), updateUser);
router.delete('/:id', authorize('Admin'), deleteUser);

module.exports = router;

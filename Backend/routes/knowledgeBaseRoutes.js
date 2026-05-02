const express = require('express');
const router = express.Router();
const { getArticles, createArticle } = require('../controllers/knowledgeBaseController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getArticles);
router.post('/', authorize('Admin', 'SubAdmin'), createArticle);

module.exports = router;

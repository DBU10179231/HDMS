const KnowledgeBase = require('../models/KnowledgeBase');

// @desc    Get all KB articles
// @route   GET /api/knowledge-base
// @access  Private
const getArticles = async (req, res) => {
  try {
    const articles = await KnowledgeBase.find().sort({ createdAt: -1 });
    res.status(200).json(articles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create KB article
// @route   POST /api/knowledge-base
// @access  Private (Admin, SubAdmin)
const createArticle = async (req, res) => {
  try {
    const { title, content, category, tags } = req.body;
    const article = await KnowledgeBase.create({
      title,
      content,
      category,
      tags,
      author: req.user._id
    });
    res.status(201).json(article);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getArticles,
  createArticle
};

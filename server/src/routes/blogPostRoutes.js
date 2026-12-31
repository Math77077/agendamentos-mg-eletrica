const express = require('express');
const router = express.Router();
const {
  getPublishedBlogPosts,
  getAllBlogPosts,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} = require('../controllers/blogPostController');
const { protect, isAdmin } = require('../middlewares/authMiddleware');

router.get('/', getPublishedBlogPosts);
router.get('/admin', protect, isAdmin, getAllBlogPosts);
router.post('/', protect, isAdmin, createBlogPost);
router.put('/:id', protect, isAdmin, updateBlogPost);
router.delete('/:id', protect, isAdmin, deleteBlogPost);

module.exports = router;

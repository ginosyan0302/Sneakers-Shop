const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getCategories,
  getCacheStats
} = require('../controllers/productController');
const { uploadMultiple, handleUploadError } = require('../middleware/upload');
const { authenticateToken } = require('../middleware/auth');

// Public routes
router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/categories', getCategories);
router.get('/cache-stats', authenticateToken, getCacheStats);
router.get('/:id', getProductById);

// Protected routes (admin only)
router.post('/', authenticateToken, uploadMultiple, handleUploadError, createProduct);
router.put('/:id', authenticateToken, uploadMultiple, handleUploadError, updateProduct);
router.delete('/:id', authenticateToken, deleteProduct);

module.exports = router;



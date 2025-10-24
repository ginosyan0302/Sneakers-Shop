const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middleware/auth');
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  syncWishlist,
  isInWishlist
} = require('../controllers/wishlistController');

// All routes require authentication
router.use(authenticateUser);

// GET /api/wishlist - Get user's wishlist
router.get('/', getWishlist);

// POST /api/wishlist/item - Add item to wishlist
router.post('/item', addToWishlist);

// DELETE /api/wishlist/item - Remove item from wishlist
router.delete('/item', removeFromWishlist);

// DELETE /api/wishlist - Clear wishlist
router.delete('/', clearWishlist);

// POST /api/wishlist/sync - Sync local wishlist with server
router.post('/sync', syncWishlist);

// GET /api/wishlist/check/:productId - Check if product is in wishlist
router.get('/check/:productId', isInWishlist);

module.exports = router;

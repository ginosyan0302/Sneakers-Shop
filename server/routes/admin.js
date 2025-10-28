const express = require('express');
const router = express.Router();
const {
  login,
  getProfile,
  updateProfile,
  getAllUsers,
  deleteUser
} = require('../controllers/adminController');
const { authenticateToken } = require('../middleware/auth');

// Public routes
router.post('/login', login);

// Protected routes
router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfile);

// User management routes
router.get('/users', authenticateToken, getAllUsers);
router.delete('/users/:userId', authenticateToken, deleteUser);

// Super admin routes disabled for now (will be added later if needed)
// router.post('/create', authenticateToken, requireSuperAdmin, createAdmin);
// router.get('/all', authenticateToken, requireSuperAdmin, getAllAdmins);
// router.put('/:id/deactivate', authenticateToken, requireSuperAdmin, deactivateAdmin);

module.exports = router;

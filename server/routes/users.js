const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getProfile,
  updateProfile
} = require('../controllers/userController');
const { authenticateUser } = require('../middleware/auth');

// Публичные маршруты
router.post('/register', register);
router.post('/login', login);

// Защищенные маршруты (требуют авторизации)
router.get('/profile', authenticateUser, getProfile);
router.put('/profile', authenticateUser, updateProfile);

module.exports = router;




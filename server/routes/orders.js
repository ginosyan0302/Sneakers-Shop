const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  updateOrderPaymentStatus,
  deleteOrder,
  getOrderStats,
  getUserOrders
} = require('../controllers/orderController');
const { authenticateToken, authenticateUser } = require('../middleware/auth');

// Optional auth middleware - добавляет req.user если токен валидный, но не требует его
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token) {
      const jwt = require('jsonwebtoken');
      const { usersDB } = require('../utils/jsonDB');
      
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (decoded.type === 'user') {
        const user = await usersDB.findById(decoded.id);
        if (user) {
          const { password, ...userWithoutPassword } = user;
          req.user = userWithoutPassword;
        }
      }
    }
    next();
  } catch (error) {
    // Игнорируем ошибки - токен опционален
    next();
  }
};

// Public routes (с опциональной аутентификацией)
router.post('/', optionalAuth, createOrder);

// User protected routes
router.get('/my-orders', authenticateUser, getUserOrders);

// Admin protected routes
router.get('/', authenticateToken, getOrders);
router.get('/stats', authenticateToken, getOrderStats);
router.get('/:id', authenticateToken, getOrderById);
router.put('/:id/status', authenticateToken, updateOrderStatus);
router.put('/:id/payment-status', authenticateToken, updateOrderPaymentStatus);
router.delete('/:id', authenticateToken, deleteOrder);

module.exports = router;

const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');

// Verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ 
        message: 'Access denied. No token provided.' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(decoded.id);
    
    if (!admin) {
      return res.status(401).json({ 
        message: 'Invalid token. Admin not found.' 
      });
    }

    // Admin account is active by default in MongoDB

    // Remove password from admin object
    const { password, ...adminWithoutPassword } = admin;
    req.admin = adminWithoutPassword;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        message: 'Invalid token.' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        message: 'Token expired.' 
      });
    }
    
    console.error('Auth middleware error:', error);
    res.status(500).json({ 
      message: 'Server error during authentication.' 
    });
  }
};

// Check if admin has super admin role (simplified for MongoDB)
const requireSuperAdmin = (req, res, next) => {
  // For now, all admins have super admin access
  next();
};

// Check if admin is not locked (simplified for MongoDB)
const checkAccountStatus = (req, res, next) => {
  // For now, no account locking in MongoDB version
  next();
};

// Verify JWT token for regular users
const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      console.log('❌ [authenticateUser] No token provided');
      return res.status(401).json({ 
        success: false,
        message: 'Access denied. No token provided.' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('🔍 [authenticateUser] Decoded token:', { id: decoded.id, type: decoded.type, email: decoded.email });
    
    // Check if it's a user token (allow tokens without type field for backward compatibility)
    if (decoded.type && decoded.type !== 'user') {
      console.log('❌ [authenticateUser] Invalid token type:', decoded.type);
      return res.status(401).json({ 
        success: false,
        message: 'Invalid token type.' 
      });
    }

    const user = await User.findById(decoded.id);
    
    if (!user) {
      console.log('❌ [authenticateUser] User not found:', decoded.id);
      return res.status(401).json({ 
        success: false,
        message: 'Invalid token. User not found.' 
      });
    }

    // Convert to plain object and remove password
    const userObject = user.toObject();
    delete userObject.password;
    req.user = userObject;
    console.log('✅ [authenticateUser] User authenticated:', user.email, 'User ID:', user._id);
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      console.log('❌ [authenticateUser] Invalid token:', error.message);
      return res.status(401).json({ 
        success: false,
        message: 'Invalid token.' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      console.log('❌ [authenticateUser] Token expired');
      return res.status(401).json({ 
        success: false,
        message: 'Token expired.' 
      });
    }
    
    console.error('❌ [authenticateUser] Error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error during authentication.' 
    });
  }
};

module.exports = {
  authenticateToken,
  authenticateUser,
  requireSuperAdmin,
  checkAccountStatus
};

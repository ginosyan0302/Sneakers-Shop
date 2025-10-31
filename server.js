const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config({ path: './config.env' });

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] 
    : function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        
        // Allow localhost, 127.0.0.1, and any local IP addresses
        const allowedPatterns = [
          /^https?:\/\/localhost(:\d+)?$/,           // localhost with optional port
          /^https?:\/\/127\.0\.0\.1(:\d+)?$/,      // 127.0.0.1 with optional port
          /^https?:\/\/192\.168\.\d+\.\d+(:\d+)?$/, // 192.168.x.x with optional port
          /^https?:\/\/10\.\d+\.\d+\.\d+(:\d+)?$/, // 10.x.x.x with optional port
          /^https?:\/\/172\.(1[6-9]|2[0-9]|3[0-1])\.\d+\.\d+(:\d+)?$/ // 172.16-31.x.x with optional port
        ];
        
        const isAllowed = allowedPatterns.some(pattern => pattern.test(origin));
        
        if (isAllowed) {
          return callback(null, true);
        }
        
        // Log rejected origin for debugging
        console.log(`⚠️  CORS blocked origin: ${origin}`);
        return callback(new Error('Not allowed by CORS'));
      },
  credentials: true
}));

// Rate limiting (отключен в режиме разработки)
if (process.env.NODE_ENV === 'production') {
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
  });
  app.use('/api/', limiter);
} else {
  console.log('⚠️  Rate limiting disabled in development mode');
}

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Database Connection
const { connectDB } = require('./server/config/db');

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/products', require('./server/routes/products'));
app.use('/api/orders', require('./server/routes/orders'));
app.use('/api/admin', require('./server/routes/admin'));
app.use('/api/users', require('./server/routes/users'));
app.use('/api/cart', require('./server/routes/cart'));
app.use('/api/wishlist', require('./server/routes/wishlist'));

// Serve static files from React app in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'client/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Frontend: http://localhost:3000`);
  console.log(`🌐 Frontend (Network): http://192.168.15.103:3000`);
  console.log(`🔌 Backend API: http://localhost:${PORT}/api`);
  console.log(`🔌 Backend API (Network): http://192.168.15.103:${PORT}/api`);
});

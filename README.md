# 🛒 Mini Shop - Sports Shoes E-commerce

A modern, minimalist e-commerce platform for sports shoes, inspired by Nike's design language. Built with React.js, Node.js, Express.js, and MongoDB.

## 🚀 Features

### Customer Features
- **Modern UI/UX**: Clean, Nike-inspired design with responsive layout
- **Product Catalog**: Browse and filter products by category, brand, price
- **Product Details**: Detailed product pages with image galleries
- **User Authentication**: Register, login, and manage personal profile
- **Shopping Cart**: Add/remove items, quantity management
- **Order History**: Track all your orders with status updates
- **Checkout Process**: Simple order form with customer information
- **Search**: Find products quickly with search functionality

### Admin Features
- **Admin Dashboard**: Manage products, orders, and settings
- **Product Management**: Add, edit, delete products with image uploads
- **Order Management**: View and update order status
- **Analytics**: Order statistics and revenue tracking
- **User Management**: Admin account management

## 🛠 Tech Stack

### Frontend
- **React.js 18** with TypeScript
- **React Router** for navigation
- **Context API** for state management
- **Axios** for API calls
- **CSS3** with custom Nike-inspired styles

### Backend
- **Node.js** with Express.js
- **MongoDB** database
- **Mongoose ODM** for database operations
- **JWT** for authentication
- **Multer** for file uploads
- **bcryptjs** for password hashing

### Security
- **Helmet.js** for security headers
- **Rate limiting** to prevent abuse
- **Input validation** and sanitization
- **CORS** configuration
- **JWT token** authentication

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v5.0 or higher)
- npm or yarn

📖 **See detailed MongoDB setup guide:** [INSTALL_MONGODB_WINDOWS.md](INSTALL_MONGODB_WINDOWS.md)

### 1. Clone the repository
```bash
git clone <repository-url>
cd mini-shop
```

### 2. Install dependencies
```bash
# Install root dependencies
npm install

# Install client dependencies
npm run install-client
```

### 3. MongoDB Setup

#### Easy Installation (Windows):
```bash
# Run automatic MongoDB installer
install-mongodb-auto.bat
```

This will:
- Download MongoDB Community Edition
- Guide you through installation
- Create necessary directories
- Start MongoDB service
- Test the connection

#### Manual Installation:
1. Download MongoDB from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Run installer and select "Complete" installation
3. Install MongoDB as a Windows Service
4. MongoDB will be available at `mongodb://localhost:27017`

#### Check MongoDB Status:
```bash
check-mongodb.bat
```

📖 **Detailed guide:** [INSTALL_MONGODB_WINDOWS.md](INSTALL_MONGODB_WINDOWS.md)

### 4. Environment Setup

The `config.env` file is already configured for local MongoDB:

```env
# MongoDB Database
MONGODB_URI=mongodb://localhost:27017/mini_shop

# For MongoDB Atlas (cloud), use:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mini_shop

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d

# Admin credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
ADMIN_EMAIL=admin@minishop.com

# File upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

### 5. Database Setup

Seed the database with sample data:

```bash
# Test MongoDB connection
npm run db:test

# Seed database with products, users, and orders
npm run db:setup

# Or manually:
npm run db:seed
```

This will create:
- ✅ 17 sample products (sports shoes)
- ✅ Default admin account
- ✅ Sample users
- ✅ Sample orders

### 6. Start the application
```bash
# Development mode (runs both frontend and backend)
npm run dev

# Or start separately:
# Backend only
npm run server

# Frontend only
npm run client
```

## 🌐 Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Admin Panel**: http://localhost:3000/admin

## 👤 Default Credentials

### Admin Access
- **Username**: admin
- **Password**: admin123
- **Email**: admin@minishop.com

### Test User
- **Email**: test@example.com
- **Password**: test123

> ⚠️ **Important**: Change these credentials in production!

## 📁 Project Structure

```
mini-shop/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React Context (Auth, Cart)
│   │   ├── services/      # API services
│   │   └── utils/         # Utility functions
│   └── public/            # Static assets
├── server/                # Express backend
│   ├── models/           # Mongoose models
│   ├── routes/           # API routes
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Custom middleware
│   ├── config/           # Database configuration
│   └── seeders/          # Database seeders
├── data/                 # JSON seed data
├── uploads/              # Uploaded images
├── config.env           # Environment variables
└── README.md            # This file
```

## 🔧 API Endpoints

### Products
- `GET /api/products` - Get all products (with filters, pagination)
- `GET /api/products/:id` - Get single product
- `GET /api/products/featured` - Get featured products
- `GET /api/products/categories` - Get categories and brands
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Users
- `POST /api/users/register` - User registration
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update user profile (protected)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get all orders (admin)
- `GET /api/orders/my-orders` - Get user's orders (protected)
- `GET /api/orders/:id` - Get single order (admin)
- `PUT /api/orders/:id/status` - Update order status (admin)
- `GET /api/orders/stats` - Get order statistics (admin)

### Admin
- `POST /api/admin/login` - Admin login
- `GET /api/admin/profile` - Get admin profile (protected)
- `PUT /api/admin/profile` - Update admin profile (protected)

## 🎨 Design System

### Colors
- **Primary**: Black (#000000)
- **Secondary**: White (#FFFFFF)
- **Accent**: Red (#FF0000)
- **Text**: Dark Gray (#333333)
- **Background**: Light Gray (#F8F9FA)

### Typography
- **Font**: Arial, sans-serif
- **Headers**: Bold, 24px+
- **Body**: Regular, 16px
- **Captions**: 14px

### Components
- **Buttons**: 44px+ height, rounded corners (12px)
- **Cards**: 12px border radius, shadow on hover
- **Spacing**: 16px, 24px, 32px grid system
- **Hover Effects**: Smooth transitions (0.3s)

## 🔍 Available Scripts

### Backend
- `npm run server` - Start backend server
- `npm run dev` - Start both frontend and backend
- `npm run db:test` - Test MongoDB connection
- `npm run db:seed` - Seed database with sample data
- `npm run db:setup` - Seed database
- `npm run db:reset` - Clear and reseed database

### Frontend
- `npm run client` - Start frontend dev server
- `npm run build` - Build frontend for production
- `npm run install-client` - Install frontend dependencies

## 🚀 Deployment

### Production Build
```bash
# Build frontend
npm run build

# Set environment variables
NODE_ENV=production
MONGODB_URI=your-production-mongodb-uri

# Start production server
npm start
```

### MongoDB Cloud (Atlas)
For production, use MongoDB Atlas (free tier available):

1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get connection string
4. Update `config.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mini_shop
   ```

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-production-jwt-secret-change-this
PORT=5000
```

## 🧪 Database Schema

### Collections

#### products
```javascript
{
  _id: String,
  name: String,
  brand: String,
  price: Number,
  originalPrice: Number,
  discount: Number,
  description: String,
  images: [String],
  sizes: [String],
  colors: [String],
  category: String,
  stockQuantity: Number,
  featured: Boolean,
  inStock: Boolean,
  onSale: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

#### users
```javascript
{
  _id: String,
  name: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  address: String,
  createdAt: Date,
  updatedAt: Date
}
```

#### orders
```javascript
{
  _id: String,
  userId: String (ref: User),
  customerName: String,
  customerEmail: String,
  customerPhone: String,
  shippingAddress: String,
  items: Array,
  totalAmount: Number,
  paymentMethod: String,
  status: String,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 📝 Development Guidelines

### Code Style
- Use TypeScript for type safety
- Follow React best practices
- Use functional components with hooks
- Implement proper error handling
- Write clean, readable code
- Add meaningful console logs for debugging

### Security Best Practices
- Validate all inputs
- Use HTTPS in production
- Implement rate limiting
- Sanitize user data
- Hash passwords with bcrypt
- Use environment variables for secrets
- Implement JWT token expiration

## 🛠️ Troubleshooting

### MongoDB Connection Issues
1. Check if MongoDB is running:
   ```bash
   check-mongodb.bat
   ```

2. Test connection:
   ```bash
   npm run db:test
   ```

3. Start MongoDB service:
   ```bash
   net start MongoDB
   ```

### Port Conflicts
- Backend runs on port 5000
- Frontend runs on port 3000
- Make sure these ports are available

### Common Errors

**"Cannot connect to MongoDB"**
- Ensure MongoDB service is running
- Check `MONGODB_URI` in config.env
- Verify port 27017 is not blocked

**"Module not found"**
- Run `npm install` in root directory
- Run `npm run install-client` for frontend

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, create an issue in the repository or check the documentation:
- [INSTALL_MONGODB_WINDOWS.md](INSTALL_MONGODB_WINDOWS.md) - MongoDB installation
- [PROGRESS.md](PROGRESS.md) - Development progress

## 🔄 Version History

- **v2.0.0** - Migrated to MongoDB with Mongoose ODM
- **v1.2.0** - Added user authentication and personal cabinet
- **v1.1.0** - Added admin panel and order management
- **v1.0.0** - Initial release with basic e-commerce functionality

---

**Built with ❤️ using modern web technologies**

🌟 **Stack**: React + Node.js + Express + MongoDB  
🎨 **Design**: Nike-inspired minimalist UI  
🔒 **Security**: JWT authentication + input validation  
📱 **Responsive**: Mobile-first design approach

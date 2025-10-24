const mongoose = require('mongoose');

const wishlistItemSchema = new mongoose.Schema({
  productId: {
    type: String,
    required: true,
    ref: 'Product'
  },
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  originalPrice: {
    type: Number,
    default: null
  },
  discount: {
    type: Number,
    default: null
  },
  onSale: {
    type: Boolean,
    default: false
  },
  image: {
    type: String,
    required: true
  },
  brand: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  inStock: {
    type: Boolean,
    default: true
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
});

const wishlistSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    ref: 'User'
  },
  items: [wishlistItemSchema],
  itemCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Middleware to update itemCount when items change
wishlistSchema.pre('save', function(next) {
  this.itemCount = this.items.length;
  this.updatedAt = new Date();
  next();
});

// Index for better performance
wishlistSchema.index({ userId: 1 });
wishlistSchema.index({ 'items.productId': 1 });

// Helper methods
wishlistSchema.methods.addItem = function(item) {
  // Check if item already exists
  const existingItem = this.items.find(item => item.productId === item.productId);
  if (existingItem) {
    return false; // Item already exists
  }
  
  this.items.push(item);
  this.itemCount = this.items.length;
  this.updatedAt = new Date();
  return true;
};

wishlistSchema.methods.removeItem = function(productId) {
  const initialLength = this.items.length;
  this.items = this.items.filter(item => item.productId !== productId);
  this.itemCount = this.items.length;
  this.updatedAt = new Date();
  return this.items.length < initialLength; // Return true if item was removed
};

wishlistSchema.methods.clear = function() {
  this.items = [];
  this.itemCount = 0;
  this.updatedAt = new Date();
};

wishlistSchema.methods.isInWishlist = function(productId) {
  return this.items.some(item => item.productId === productId);
};

// Static methods
wishlistSchema.statics.findByUserId = function(userId) {
  return this.findOne({ userId });
};

wishlistSchema.statics.createForUser = function(userId) {
  return this.create({ userId, items: [], itemCount: 0 });
};

module.exports = mongoose.model('Wishlist', wishlistSchema);

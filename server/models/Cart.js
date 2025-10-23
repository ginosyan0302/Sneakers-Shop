const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  productId: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  image: {
    type: String,
    required: true
  },
  size: {
    type: String,
    required: true
  },
  color: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  }
}, { _id: false });

const cartSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  items: [cartItemSchema],
  total: {
    type: Number,
    default: 0,
    min: 0
  },
  itemCount: {
    type: Number,
    default: 0,
    min: 0
  },
  expiresAt: {
    type: Date,
    default: () => Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 дней
    index: { expires: '30d' }
  }
}, {
  timestamps: true,
  collection: 'carts'
});

// Автоматический пересчет total и itemCount перед сохранением
cartSchema.pre('save', function(next) {
  if (this.items && this.items.length > 0) {
    this.total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    this.itemCount = this.items.reduce((sum, item) => sum + item.quantity, 0);
  } else {
    this.total = 0;
    this.itemCount = 0;
  }
  next();
});

// Метод для добавления товара
cartSchema.methods.addItem = function(item) {
  const existingItemIndex = this.items.findIndex(
    i => i.productId === item.productId && i.size === item.size && i.color === item.color
  );

  if (existingItemIndex > -1) {
    this.items[existingItemIndex].quantity += item.quantity || 1;
  } else {
    this.items.push({
      productId: item.productId,
      name: item.name,
      price: item.price,
      image: item.image,
      size: item.size,
      color: item.color,
      quantity: item.quantity || 1
    });
  }
};

// Метод для удаления товара
cartSchema.methods.removeItem = function(productId, size, color) {
  this.items = this.items.filter(
    item => !(item.productId === productId && item.size === size && item.color === color)
  );
};

// Метод для обновления количества
cartSchema.methods.updateQuantity = function(productId, size, color, quantity) {
  const item = this.items.find(
    i => i.productId === productId && i.size === size && i.color === color
  );
  
  if (item) {
    if (quantity <= 0) {
      this.removeItem(productId, size, color);
    } else {
      item.quantity = quantity;
    }
  }
};

const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart;


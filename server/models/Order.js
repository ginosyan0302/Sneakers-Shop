const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true
  },
  userId: {
    type: String,
    ref: 'User',
    default: null // Can be null for guest orders
  },
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true
  },
  customerEmail: {
    type: String,
    required: [true, 'Customer email is required'],
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  customerPhone: {
    type: String,
    required: [true, 'Customer phone is required'],
    trim: true
  },
  shippingAddress: {
    type: String,
    required: [true, 'Shipping address is required']
  },
  items: {
    type: Array,
    required: [true, 'Order items are required'],
    default: []
  },
  totalAmount: {
    type: Number,
    required: [true, 'Total amount is required'],
    min: [0, 'Total amount cannot be negative']
  },
  shippingCost: {
    type: Number,
    required: [true, 'Shipping cost is required'],
    min: [0, 'Shipping cost cannot be negative'],
    default: 0
  },
  subtotal: {
    type: Number,
    required: [true, 'Subtotal is required'],
    min: [0, 'Subtotal cannot be negative']
  },
  paymentMethod: {
    type: String,
    required: [true, 'Payment method is required'],
    enum: {
      values: ['cash', 'card', 'online'],
      message: '{VALUE} is not a valid payment method'
    }
  },
  status: {
    type: String,
    required: true,
    default: 'New',
    enum: {
      values: ['New', 'In progress', 'Delivered', 'Canceled'],
      message: '{VALUE} is not a valid status'
    }
  },
  paymentStatus: {
    type: String,
    default: 'Pending',
    enum: {
      values: ['Paid', 'Pending', 'Failed'],
      message: '{VALUE} is not a valid payment status'
    }
  },
  orderNumber: {
    type: String,
    default: () => 'ORD-' + Date.now().toString(36).toUpperCase()
  },
  notes: {
    type: String,
    default: null
  }
}, {
  timestamps: true,
  collection: 'orders'
});

// Индексы
orderSchema.index({ userId: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;

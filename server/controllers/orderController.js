const { Order, Product } = require('../models');
const { calculateShipping, calculateTotalWithShipping } = require('../utils/shipping');

// Generate unique ID
const generateId = () => {
  return 'order_' + Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Create new order
const createOrder = async (req, res) => {
  try {
    const { customer, items, paymentMethod, notes } = req.body;

    // Validate required fields
    if (!customer || !items || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Customer info, items, and payment method are required'
      });
    }

    // Calculate subtotal
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findOne({ _id: item.productId });
      
      if (product) {
        const itemTotal = parseFloat(product.price) * parseInt(item.quantity);
        subtotal += itemTotal;

        orderItems.push({
          product: product._id,
          productName: product.name,
          productBrand: product.brand,
          productImage: product.images && product.images[0] ? product.images[0] : '',
          quantity: item.quantity,
          size: item.size,
          color: item.color,
          price: parseFloat(product.price)
        });
      }
    }

    // Calculate shipping and total
    const shippingCalculation = calculateShipping(subtotal);
    const shippingCost = shippingCalculation.cost;
    const totalAmount = subtotal + shippingCost;

    // Create order
    const orderData = {
      _id: generateId(),
      orderNumber: 'ORD-' + Date.now().toString(36).toUpperCase(),
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      shippingAddress: customer.address,
      items: orderItems,
      subtotal,
      shippingCost,
      totalAmount,
      paymentMethod,
      notes: notes || '',
      status: 'New',
      paymentStatus: 'Pending',
      // Add userId if user is authenticated
      userId: req.user ? (req.user._id || req.user.id) : null
    };

    const order = await Order.create(orderData);

    console.log('✅ Order created:', order._id);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order
    });
  } catch (error) {
    console.error('❌ Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating order',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get all orders (admin only)
const getOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (status) filter.status = status;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [orders, count] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .skip(skip),
      Order.countDocuments(filter)
    ]);

    // Transform orders to include customer object
    const transformedOrders = orders.map(order => ({
      ...order.toObject(),
      customer: {
        name: order.customerName,
        email: order.customerEmail,
        phone: order.customerPhone,
        address: order.shippingAddress
      }
    }));

    const totalPages = Math.ceil(count / parseInt(limit));

    console.log(`📦 Fetched ${orders.length} orders (page ${page}/${totalPages})`);

    res.json({
      success: true,
      data: transformedOrders,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalOrders: count,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('❌ Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get single order by ID (admin only)
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Populate product details for each item
    const populatedItems = await Promise.all(
      order.items.map(async (item) => {
        const product = await Product.findById(item.product);
        return {
          ...item.toObject(),
          product: product ? {
            _id: product._id,
            name: product.name,
            brand: product.brand,
            price: product.price,
            images: product.images || []
          } : null
        };
      })
    );

    console.log('📦 Order fetched:', order._id);

    // Transform order to include customer object and populated items
    const transformedOrder = {
      ...order.toObject(),
      customer: {
        name: order.customerName,
        email: order.customerEmail,
        phone: order.customerPhone,
        address: order.shippingAddress
      },
      items: populatedItems
    };

    res.json({
      success: true,
      data: transformedOrder
    });
  } catch (error) {
    console.error('❌ Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Update order status (admin only)
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const validStatuses = ['New', 'In progress', 'Delivered', 'Canceled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const order = await Order.findOne({ _id: req.params.id });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    order.status = status;
    await order.save();

    console.log('✅ Order status updated:', order._id, 'to', status);

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: order
    });
  } catch (error) {
    console.error('❌ Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating order status',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Update order payment status (admin only)
const updateOrderPaymentStatus = async (req, res) => {
  try {
    const { paymentStatus } = req.body;

    if (!paymentStatus) {
      return res.status(400).json({
        success: false,
        message: 'Payment status is required'
      });
    }

    const validStatuses = ['Paid', 'Pending', 'Failed'];
    if (!validStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid payment status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const order = await Order.findOne({ _id: req.params.id });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    order.paymentStatus = paymentStatus;
    await order.save();

    console.log('✅ Order payment status updated:', order._id, 'to', paymentStatus);

    res.json({
      success: true,
      message: 'Order payment status updated successfully',
      data: order
    });
  } catch (error) {
    console.error('❌ Update order payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating order payment status',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Delete order (admin only)
const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    await Order.deleteOne({ _id: req.params.id });

    console.log('✅ Order deleted:', order._id);

    res.json({
      success: true,
      message: 'Order deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting order',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get order statistics (admin only)
const getOrderStats = async (req, res) => {
  try {
    const orders = await Order.find();

    const stats = {
      totalOrders: orders.length,
      totalRevenue: orders.reduce((sum, order) => sum + parseFloat(order.totalAmount || 0), 0),
      newOrders: orders.filter(o => o.status === 'New').length,
      inProgressOrders: orders.filter(o => o.status === 'In progress').length,
      deliveredOrders: orders.filter(o => o.status === 'Delivered').length,
      cancelledOrders: orders.filter(o => o.status === 'Canceled').length,
      completedOrders: orders.filter(o => o.status === 'Delivered').length
    };

    console.log('📊 Order stats:', stats.totalOrders, 'orders, $', stats.totalRevenue.toFixed(2), 'revenue');

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('❌ Get order stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get user's orders (authenticated user)
const getUserOrders = async (req, res) => {
  try {
    // Get user ID (support both _id and id formats)
    const userId = req.user._id || req.user.id;
    console.log('📦 Fetching orders for user:', userId, 'User object:', { _id: req.user._id, id: req.user.id });
    
    if (!userId) {
      console.error('❌ No user ID found in request');
      return res.status(400).json({
        success: false,
        message: 'User ID not found'
      });
    }
    
    const orders = await Order.find({ userId: userId })
      .sort({ createdAt: -1 });

    console.log(`✅ Found ${orders.length} orders for user ${userId}`);

    res.json({
      success: true,
      data: orders,
      total: orders.length
    });
  } catch (error) {
    console.error('❌ Get user orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user orders',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  updateOrderPaymentStatus,
  deleteOrder,
  getOrderStats,
  getUserOrders
};

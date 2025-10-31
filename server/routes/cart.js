const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const { authenticateUser } = require('../middleware/auth');

// @route   GET /api/cart
// @desc    Получить корзину пользователя
// @access  Private
router.get('/', authenticateUser, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    console.log('📦 [GET /api/cart] User:', userId);

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      // Создаем пустую корзину если не существует
      cart = await Cart.create({
        userId,
        items: [],
        total: 0,
        itemCount: 0
      });
      console.log('✅ [GET /api/cart] Created new cart');
    }

    res.json({
      success: true,
      data: {
        items: cart.items,
        total: cart.total,
        itemCount: cart.itemCount
      }
    });
  } catch (error) {
    console.error('❌ [GET /api/cart] Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching cart',
      error: error.message
    });
  }
});

// @route   POST /api/cart/item
// @desc    Добавить товар в корзину
// @access  Private
router.post('/item', authenticateUser, async (req, res) => {
  try {
    const { productId, name, price, image, size, color, quantity = 1 } = req.body;

    console.log('➕ [POST /api/cart/item] Adding item:', { productId, size, color, quantity });

    // Валидация
    if (!productId || !name || !price || !image || !size || !color) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    const userId = req.user._id || req.user.id;
    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    cart.addItem({ productId, name, price, image, size, color, quantity });
    await cart.save();

    console.log('✅ [POST /api/cart/item] Item added. Total items:', cart.itemCount);

    res.json({
      success: true,
      data: {
        items: cart.items,
        total: cart.total,
        itemCount: cart.itemCount
      },
      message: 'Item added to cart'
    });
  } catch (error) {
    console.error('❌ [POST /api/cart/item] Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error adding item to cart',
      error: error.message
    });
  }
});

// @route   DELETE /api/cart/item
// @desc    Удалить товар из корзины
// @access  Private
router.delete('/item', authenticateUser, async (req, res) => {
  try {
    const { productId, size, color } = req.body;

    console.log('🗑️  [DELETE /api/cart/item] Removing item:', { productId, size, color });

    if (!productId || !size || !color) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    const userId = req.user._id || req.user.id;
    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    cart.removeItem(productId, size, color);
    await cart.save();

    console.log('✅ [DELETE /api/cart/item] Item removed. Total items:', cart.itemCount);

    res.json({
      success: true,
      data: {
        items: cart.items,
        total: cart.total,
        itemCount: cart.itemCount
      },
      message: 'Item removed from cart'
    });
  } catch (error) {
    console.error('❌ [DELETE /api/cart/item] Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error removing item from cart',
      error: error.message
    });
  }
});

// @route   PUT /api/cart/item
// @desc    Обновить количество товара
// @access  Private
router.put('/item', authenticateUser, async (req, res) => {
  try {
    const { productId, size, color, quantity } = req.body;

    console.log('🔄 [PUT /api/cart/item] Updating quantity:', { productId, size, color, quantity });

    if (!productId || !size || !color || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    const userId = req.user._id || req.user.id;
    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    cart.updateQuantity(productId, size, color, quantity);
    await cart.save();

    console.log('✅ [PUT /api/cart/item] Quantity updated. Total items:', cart.itemCount);

    res.json({
      success: true,
      data: {
        items: cart.items,
        total: cart.total,
        itemCount: cart.itemCount
      },
      message: 'Cart updated'
    });
  } catch (error) {
    console.error('❌ [PUT /api/cart/item] Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error updating cart',
      error: error.message
    });
  }
});

// @route   POST /api/cart/sync
// @desc    Синхронизировать локальную корзину с серверной
// @access  Private
router.post('/sync', authenticateUser, async (req, res) => {
  try {
    const { items } = req.body;
    const userId = req.user._id || req.user.id;

    console.log('🔄 [POST /api/cart/sync] Syncing cart. User:', userId);
    console.log('🔄 [POST /api/cart/sync] Items received:', items ? items.length : 0);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    if (!items || !Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid items data'
      });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    // Очищаем корзину перед синхронизацией для простоты
    cart.items = [];

    // Мерджим локальную корзину с серверной
    items.forEach(item => {
      try {
        cart.addItem({
          productId: item.id || item.productId,
          name: item.name,
          price: item.price,
          image: item.image || item.images?.[0] || '',
          size: item.size,
          color: item.color,
          quantity: item.quantity || 1
        });
      } catch (itemError) {
        console.error('❌ [POST /api/cart/sync] Error adding item:', item, itemError);
      }
    });

    await cart.save();

    console.log('✅ [POST /api/cart/sync] Cart synced. Total items:', cart.itemCount);

    res.json({
      success: true,
      data: {
        items: cart.items,
        total: cart.total,
        itemCount: cart.itemCount
      },
      message: 'Cart synchronized'
    });
  } catch (error) {
    console.error('❌ [POST /api/cart/sync] Error:', error);
    console.error('❌ [POST /api/cart/sync] Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Error synchronizing cart',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   DELETE /api/cart
// @desc    Очистить корзину
// @access  Private
router.delete('/', authenticateUser, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    console.log('🗑️  [DELETE /api/cart] Clearing cart for user:', userId);

    const cart = await Cart.findOne({ userId });

    if (cart) {
      cart.items = [];
      cart.total = 0;
      cart.itemCount = 0;
      await cart.save();
      console.log('✅ [DELETE /api/cart] Cart cleared');
    }

    res.json({
      success: true,
      data: {
        items: [],
        total: 0,
        itemCount: 0
      },
      message: 'Cart cleared'
    });
  } catch (error) {
    console.error('❌ [DELETE /api/cart] Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error clearing cart',
      error: error.message
    });
  }
});

module.exports = router;


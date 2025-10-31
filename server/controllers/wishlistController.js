const { Wishlist } = require('../models');
const { Product } = require('../models');

// Get user's wishlist
const getWishlist = async (req, res) => {
  try {
    const userId = req.user._id;
    
    let wishlist = await Wishlist.findByUserId(userId);
    
    if (!wishlist) {
      // Create new wishlist for user
      wishlist = await Wishlist.createForUser(userId);
    }
    
    res.json({
      success: true,
      data: {
        items: wishlist.items,
        itemCount: wishlist.itemCount
      }
    });
  } catch (error) {
    console.error('Error getting wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting wishlist'
    });
  }
};

// Add item to wishlist
const addToWishlist = async (req, res) => {
  try {
    const userId = req.user._id;
    const {
      id: productId,
      name,
      price,
      originalPrice,
      discount,
      onSale,
      image,
      brand,
      category,
      inStock,
      addedAt
    } = req.body;

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    let wishlist = await Wishlist.findByUserId(userId);
    
    if (!wishlist) {
      wishlist = await Wishlist.createForUser(userId);
    }

    // Check if item already exists
    if (wishlist.isInWishlist(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Product already in wishlist'
      });
    }

    // Add item to wishlist
    const wishlistItem = {
      productId,
      name,
      price,
      originalPrice,
      discount,
      onSale,
      image,
      brand,
      category,
      inStock,
      addedAt: addedAt || new Date().toISOString()
    };

    wishlist.addItem(wishlistItem);
    await wishlist.save();

    console.log('✅ Item added to wishlist:', name);

    res.json({
      success: true,
      data: {
        items: wishlist.items,
        itemCount: wishlist.itemCount
      }
    });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding to wishlist'
    });
  }
};

// Remove item from wishlist
const removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.body;

    const wishlist = await Wishlist.findByUserId(userId);
    
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found'
      });
    }

    const removed = wishlist.removeItem(productId);
    
    if (!removed) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in wishlist'
      });
    }

    await wishlist.save();

    console.log('✅ Item removed from wishlist:', productId);

    res.json({
      success: true,
      data: {
        items: wishlist.items,
        itemCount: wishlist.itemCount
      }
    });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing from wishlist'
    });
  }
};

// Clear wishlist
const clearWishlist = async (req, res) => {
  try {
    const userId = req.user._id;

    const wishlist = await Wishlist.findByUserId(userId);
    
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found'
      });
    }

    wishlist.clear();
    await wishlist.save();

    console.log('✅ Wishlist cleared for user:', userId);

    res.json({
      success: true,
      data: {
        items: [],
        itemCount: 0
      }
    });
  } catch (error) {
    console.error('Error clearing wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Error clearing wishlist'
    });
  }
};

// Sync wishlist (merge local and server)
const syncWishlist = async (req, res) => {
  try {
    console.log('🔄 [POST /api/wishlist/sync] req.user:', req.user);
    const userId = req.user._id || req.user.id;
    const { items } = req.body;

    console.log('🔄 [POST /api/wishlist/sync] Syncing wishlist. User:', userId);
    console.log('🔄 [POST /api/wishlist/sync] Items received:', items ? items.length : 0);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    let wishlist = await Wishlist.findByUserId(userId);
    
    if (!wishlist) {
      wishlist = await Wishlist.createForUser(userId);
    }

    // Merge local items with server items
    const localItems = items || [];

    // Add local items that don't exist on server
    localItems.forEach(localItem => {
      try {
        const productId = localItem.id || localItem.productId;
        if (!wishlist.isInWishlist(productId)) {
          const wishlistItem = {
            productId,
            name: localItem.name,
            price: localItem.price,
            originalPrice: localItem.originalPrice,
            discount: localItem.discount,
            onSale: localItem.onSale,
            image: localItem.image || localItem.images?.[0] || '',
            brand: localItem.brand,
            category: localItem.category,
            inStock: localItem.inStock,
            addedAt: localItem.addedAt || new Date().toISOString()
          };
          wishlist.addItem(wishlistItem);
        }
      } catch (itemError) {
        console.error('❌ [POST /api/wishlist/sync] Error adding item:', localItem, itemError);
      }
    });

    await wishlist.save();

    console.log('✅ [POST /api/wishlist/sync] Wishlist synced. Total items:', wishlist.itemCount);

    res.json({
      success: true,
      data: {
        items: wishlist.items,
        itemCount: wishlist.itemCount
      }
    });
  } catch (error) {
    console.error('❌ [POST /api/wishlist/sync] Error:', error);
    console.error('❌ [POST /api/wishlist/sync] Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Error syncing wishlist',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Check if product is in wishlist
const isInWishlist = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;

    const wishlist = await Wishlist.findByUserId(userId);
    
    if (!wishlist) {
      return res.json({
        success: true,
        data: { isInWishlist: false }
      });
    }

    const isInWishlist = wishlist.isInWishlist(productId);

    res.json({
      success: true,
      data: { isInWishlist }
    });
  } catch (error) {
    console.error('Error checking wishlist status:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking wishlist status'
    });
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  syncWishlist,
  isInWishlist
};

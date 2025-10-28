const { Product } = require('../models');
const path = require('path');
const fs = require('fs');
const { getCachedProducts, getCachedMeta, clearProductCache, clearMetaCache } = require('../utils/cache');

// Generate unique ID
const generateId = () => {
  return 'prod_' + Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Get all products with filtering and pagination
const getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      subcategory,
      brand,
      minPrice,
      maxPrice,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Параметры для кэша
    const cacheParams = {
      page: parseInt(page),
      limit: parseInt(limit),
      category,
      subcategory,
      brand,
      minPrice,
      maxPrice,
      search,
      sortBy,
      sortOrder
    };

    // Используем кэшированную функцию
    const result = await getCachedProducts(cacheParams, async () => {
      // Build filter object
      const filter = {};
      
      if (category) filter.category = category;
      if (subcategory) {
        // Case-insensitive subcategory search
        filter.subcategory = { $regex: new RegExp(`^${subcategory}$`, 'i') };
      }
      if (brand) filter.brand = brand;
      
      if (minPrice || maxPrice) {
        filter.price = {};
        if (minPrice) filter.price.$gte = parseFloat(minPrice);
        if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
      }
      
      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { brand: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } }
        ];
      }

      // Pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);

      // Sort object
      const sort = {};
      sort[sortBy] = sortOrder.toLowerCase() === 'asc' ? 1 : -1;

      // Query products
      const [products, count] = await Promise.all([
        Product.find(filter)
          .sort(sort)
          .limit(parseInt(limit))
          .skip(skip),
        Product.countDocuments(filter)
      ]);

      const totalPages = Math.ceil(count / parseInt(limit));

      console.log(`📦 Fetched ${products.length} products (page ${page}/${totalPages})`);

      return {
        success: true,
        data: products,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalProducts: count,
          hasNext: parseInt(page) < totalPages,
          hasPrev: parseInt(page) > 1
        }
      };
    });

    res.json(result);
  } catch (error) {
    console.error('❌ Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching products',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get single product by ID
const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    console.log('📦 Product fetched:', product._id);

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('❌ Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching product',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Create new product
const createProduct = async (req, res) => {
  try {
    const {
      name,
      sku,
      brand,
      price,
      originalPrice,
      discount,
      description,
      sizes,
      colors,
      category,
      stockQuantity,
      featured,
      onSale
    } = req.body;

    // Handle uploaded images
    const images = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        images.push(`/uploads/${file.filename}`);
      });
    }

    const productData = {
      _id: generateId(),
      name,
      sku,
      brand,
      price: parseFloat(price),
      originalPrice: originalPrice ? parseFloat(originalPrice) : null,
      discount: discount ? parseInt(discount) : 0,
      description,
      images,
      sizes: typeof sizes === 'string' ? sizes.split(',').map(s => s.trim()) : sizes || [],
      colors: typeof colors === 'string' ? colors.split(',').map(c => c.trim()) : colors || [],
      category,
      stockQuantity: parseInt(stockQuantity) || 0,
      featured: featured === 'true' || featured === true,
      inStock: parseInt(stockQuantity) > 0,
      onSale: onSale === 'true' || onSale === true
    };

    const product = await Product.create(productData);

    console.log('✅ Product created:', product._id);
    
    // Очищаем кэш при создании нового товара
    clearProductCache();

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });
  } catch (error) {
    console.error('❌ Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating product',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const {
      name,
      sku,
      brand,
      price,
      originalPrice,
      discount,
      description,
      sizes,
      colors,
      category,
      stockQuantity,
      featured,
      onSale,
      existingImages
    } = req.body;

    // Handle existing images (for removal/reordering)
    if (existingImages !== undefined) {
      const existingImagesArray = typeof existingImages === 'string' 
        ? JSON.parse(existingImages) 
        : existingImages;
      
      // Find images that were removed
      const removedImages = product.images.filter(img => !existingImagesArray.includes(img));
      
      // Delete removed image files from filesystem
      removedImages.forEach(imagePath => {
        // Skip external URLs
        if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
          return;
        }
        
        const fullPath = path.join(__dirname, '../../', imagePath);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
          console.log('🗑️ Deleted removed image:', imagePath);
        }
      });
      
      // Update the images array with the new order and removed images
      product.images = existingImagesArray;
    }

    // Handle new uploaded images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => `/uploads/${file.filename}`);
      product.images = [...product.images, ...newImages];
    }

    // Update fields
    if (name !== undefined) product.name = name;
    if (sku !== undefined) product.sku = sku;
    if (brand !== undefined) product.brand = brand;
    if (price !== undefined) product.price = parseFloat(price);
    if (originalPrice !== undefined) product.originalPrice = parseFloat(originalPrice);
    if (discount !== undefined) product.discount = parseInt(discount);
    if (description !== undefined) product.description = description;
    if (sizes !== undefined) {
      product.sizes = typeof sizes === 'string' ? sizes.split(',').map(s => s.trim()) : sizes;
    }
    if (colors !== undefined) {
      product.colors = typeof colors === 'string' ? colors.split(',').map(c => c.trim()) : colors;
    }
    if (category !== undefined) product.category = category;
    if (stockQuantity !== undefined) {
      product.stockQuantity = parseInt(stockQuantity);
      product.inStock = parseInt(stockQuantity) > 0;
    }
    if (featured !== undefined) product.featured = featured === 'true' || featured === true;
    if (onSale !== undefined) product.onSale = onSale === 'true' || onSale === true;

    await product.save();

    console.log('✅ Product updated:', product._id);
    
    // Очищаем кэш при обновлении товара
    clearProductCache();

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: product
    });
  } catch (error) {
    console.error('❌ Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating product',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Delete product
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Delete associated image files
    if (product.images && product.images.length > 0) {
      product.images.forEach(imagePath => {
        // Skip external URLs
        if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
          return;
        }
        
        const fullPath = path.join(__dirname, '../../', imagePath);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
          console.log('🗑️  Deleted image:', imagePath);
        }
      });
    }

    await Product.deleteOne({ _id: req.params.id });

    console.log('✅ Product deleted:', req.params.id);
    
    // Очищаем кэш при удалении товара
    clearProductCache();

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting product',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get featured products
const getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({
      featured: true,
      inStock: true
    })
      .sort({ createdAt: -1 })
      .limit(8);

    console.log(`⭐ Fetched ${products.length} featured products`);

    res.json({
      success: true,
      data: products
    });
  } catch (error) {
    console.error('❌ Get featured products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching featured products',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get product categories and brands
const getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    const brands = await Product.distinct('brand');
    
    // Get subcategories for each main category
    const subcategories = {};
    for (const category of categories) {
      const subs = await Product.distinct('subcategory', { 
        category: category,
        subcategory: { $ne: null }
      });
      if (subs.length > 0) {
        subcategories[category] = subs;
      }
    }

    console.log(`📂 Categories: ${categories.length}, Brands: ${brands.length}`);
    console.log(`📂 Subcategories:`, subcategories);

    res.json({
      success: true,
      data: {
        categories,
        brands,
        subcategories
      }
    });
  } catch (error) {
    console.error('❌ Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get cache statistics (admin only)
const getCacheStats = async (req, res) => {
  try {
    const { getCacheStats } = require('../utils/cache');
    const stats = getCacheStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('❌ Get cache stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching cache statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getCategories,
  getCacheStats
};

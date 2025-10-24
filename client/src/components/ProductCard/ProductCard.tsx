import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCurrency } from '../../context/CurrencyContext';
import './ProductCard.css';

interface Product {
  _id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  onSale?: boolean;
  images: string[];
  category: string;
  inStock: boolean;
  featured?: boolean;
  sizes?: string[];
  colors?: string[];
}

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const { addItem } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { formatPrice } = useCurrency();

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      alert('Please select size and color');
      return;
    }

    if (!product.inStock) {
      alert('This product is out of stock');
      return;
    }

    addItem({
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
      size: selectedSize,
      color: selectedColor,
    });

    console.log('✅ Product added to cart:', product.name);
  };

  const handleQuickAdd = () => {
    if (product.sizes && product.sizes.length > 0) {
      setSelectedSize(product.sizes[0]);
    }
    if (product.colors && product.colors.length > 0) {
      setSelectedColor(product.colors[0]);
    }
    handleAddToCart();
  };

  const handleWishlistToggle = async () => {
    try {
      if (isInWishlist(product._id)) {
        await removeFromWishlist(product._id);
        console.log('💔 Product removed from wishlist:', product.name);
      } else {
        await addToWishlist({
          id: product._id,
          name: product.name,
          price: product.price,
          originalPrice: product.originalPrice,
          discount: product.discount,
          onSale: product.onSale,
          image: product.images[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
          brand: product.brand,
          category: product.category,
          inStock: product.inStock
        });
        console.log('❤️ Product added to wishlist:', product.name);
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error);
    }
  };

  return (
    <div className="product-card">
      <Link to={`/product/${product._id}`} className="product-link">
        <div className="product-image-container">
          <img 
            src={product.images[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'} 
            alt={product.name}
            className="product-image"
            loading="lazy"
          />
          {product.onSale && product.discount && (
            <div className="sale-badge">-{product.discount}% SALE</div>
          )}
          {product.featured && !product.onSale && (
            <div className="featured-badge">Featured</div>
          )}
          {!product.inStock && (
            <div className="out-of-stock-overlay">
              <span>Out of Stock</span>
            </div>
          )}
          {/* Wishlist Button */}
          <button
            className={`wishlist-btn ${isInWishlist(product._id) ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleWishlistToggle();
            }}
            title={isInWishlist(product._id) ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <span className="heart-icon">❤️</span>
          </button>
        </div>
      </Link>

      <div className="product-info">
        <div className="product-brand">{product.brand}</div>
        <h3 className="product-name">
          <Link to={`/product/${product._id}`} className="product-name-link">
            {product.name}
          </Link>
        </h3>
        <div className="product-category">{product.category}</div>
        
        <div className="product-price">
          {product.originalPrice && product.onSale ? (
            <div className="price-container">
              <span className="original-price">{formatPrice(product.originalPrice)}</span>
              <span className="sale-price">{formatPrice(product.price)}</span>
              <span className="save-amount">Save ${product.originalPrice - product.price}</span>
            </div>
          ) : (
            <span className="current-price">{formatPrice(product.price)}</span>
          )}
        </div>

        {/* Size Selection */}
        {product.sizes && product.sizes.length > 0 && (
          <div className="product-sizes">
            <label className="size-label">Size:</label>
            <select 
              value={selectedSize} 
              onChange={(e) => setSelectedSize(e.target.value)}
              className="size-select"
              disabled={!product.inStock}
            >
              <option value="">Select Size</option>
              {product.sizes.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </div>
        )}

        {/* Color Selection */}
        {product.colors && product.colors.length > 0 && (
          <div className="product-colors">
            <label className="color-label">Color:</label>
            <div className="color-options">
              {product.colors.map((color) => (
                <button
                  key={color}
                  className={`color-option ${selectedColor === color ? 'selected' : ''}`}
                  style={{ backgroundColor: color.toLowerCase() }}
                  onClick={() => setSelectedColor(color)}
                  disabled={!product.inStock}
                  title={color}
                />
              ))}
            </div>
          </div>
        )}

        {/* Add to Cart Button */}
        <div className="product-actions">
          {product.inStock ? (
            <button
              className="btn btn-primary add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={!selectedSize || !selectedColor}
            >
              Add to Cart
            </button>
          ) : (
            <button className="btn btn-secondary" disabled>
              Out of Stock
            </button>
          )}

          {/* Quick Add Button (if size and color are available) */}
          {product.inStock && product.sizes && product.colors && 
           product.sizes.length > 0 && product.colors.length > 0 && (
            <button
              className="btn btn-outline quick-add-btn"
              onClick={handleQuickAdd}
            >
              Quick Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../services/api';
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
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const { addItem } = useCart();

  const handleAddToCart = async () => {
    if (!selectedSize || !selectedColor) {
      alert('Please select size and color');
      return;
    }

    if (!product.inStock) {
      alert('This product is out of stock');
      return;
    }

    setIsAddingToCart(true);

    try {
      addItem({
        id: product._id,
        name: product.name,
        price: product.price,
        image: product.images[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
        size: selectedSize,
        color: selectedColor,
      });

      // Successfully added to cart - no notification needed
      console.log('✅ Product added to cart:', product.name);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to cart. Please try again.');
    } finally {
      setIsAddingToCart(false);
    }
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
              disabled={isAddingToCart || !selectedSize || !selectedColor}
            >
              {isAddingToCart ? 'Adding...' : 'Add to Cart'}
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
              disabled={isAddingToCart}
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

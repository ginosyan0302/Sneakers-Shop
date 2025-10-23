import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { productAPI, formatPrice } from '../../services/api';
import './ProductDetail.css';

interface Product {
  _id: string;
  name: string;
  brand: string;
  price: number;
  description: string;
  images: string[];
  sizes: string[];
  colors: string[];
  category: string;
  inStock: boolean;
  stockQuantity: number;
  rating: number;
  numReviews: number;
}

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedImage, setSelectedImage] = useState<number>(0);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getProduct(id!);
      setProduct(response.data.data);
      
      // Set default selections
      if (response.data.data.sizes && response.data.data.sizes.length > 0) {
        setSelectedSize(response.data.data.sizes[0]);
      }
      if (response.data.data.colors && response.data.data.colors.length > 0) {
        setSelectedColor(response.data.data.colors[0]);
      }
    } catch (err) {
      setError('Product not found');
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;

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

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="product-detail-loading">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail-error">
        <div className="error-container">
          <h2>Product Not Found</h2>
          <p>The product you're looking for doesn't exist or has been removed.</p>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="product-detail">
      <div className="container">
        <div className="product-detail-content">
          {/* Product Images */}
          <div className="product-images">
            <div className="main-image">
              <img 
                src={product.images[selectedImage] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'} 
                alt={product.name}
              />
            </div>
            
            {product.images.length > 1 && (
              <div className="image-thumbnails">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                    onClick={() => setSelectedImage(index)}
                  >
                    <img src={image} alt={`${product.name} ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="product-info">
            <div className="product-breadcrumb">
              <span>{product.brand}</span>
              <span>•</span>
              <span>{product.category}</span>
            </div>
            
            <h1 className="product-title">{product.name}</h1>
            
            <div className="product-rating">
              <div className="stars">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className={`star ${i < Math.floor(product.rating || 0) ? 'filled' : ''}`}>
                    ★
                  </span>
                ))}
              </div>
              <span className="rating-text">
                {product.rating ? product.rating.toFixed(1) : 'N/A'} ({product.numReviews || 0} reviews)
              </span>
            </div>
            
            <div className="product-price">
              {formatPrice(product.price)}
            </div>
            
            <div className="product-description">
              <h3>Description</h3>
              <p>{product.description}</p>
            </div>

            {/* Size Selection */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="product-options">
                <h3>Size</h3>
                <div className="size-options">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      className={`size-option ${selectedSize === size ? 'selected' : ''}`}
                      onClick={() => setSelectedSize(size)}
                      disabled={!product.inStock}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color Selection */}
            {product.colors && product.colors.length > 0 && (
              <div className="product-options">
                <h3>Color</h3>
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

            {/* Stock Status */}
            <div className="product-stock">
              {product.inStock ? (
                <span className="in-stock">
                  ✓ In Stock ({product.stockQuantity} available)
                </span>
              ) : (
                <span className="out-of-stock">
                  ✗ Out of Stock
                </span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="product-actions">
              {product.inStock ? (
                <>
                  <button
                    className="btn btn-primary add-to-cart-btn"
                    onClick={handleAddToCart}
                    disabled={isAddingToCart || !selectedSize || !selectedColor}
                  >
                    {isAddingToCart ? 'Adding...' : 'Add to Cart'}
                  </button>
                  <button
                    className="btn btn-outline buy-now-btn"
                    onClick={handleBuyNow}
                    disabled={isAddingToCart || !selectedSize || !selectedColor}
                  >
                    Buy Now
                  </button>
                </>
              ) : (
                <button className="btn btn-secondary" disabled>
                  Out of Stock
                </button>
              )}
            </div>

            {/* Product Features */}
            <div className="product-features">
              <h3>Features</h3>
              <ul>
                <li>Premium quality materials</li>
                <li>Comfortable fit and design</li>
                <li>Durable construction</li>
                <li>Free shipping on all orders</li>
                <li>30-day return policy</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;

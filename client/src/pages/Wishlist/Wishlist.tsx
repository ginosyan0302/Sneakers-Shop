import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useCurrency } from '../../context/CurrencyContext';
import './Wishlist.css';

const Wishlist: React.FC = () => {
  const { state, removeFromWishlist, clearWishlist } = useWishlist();
  const { addItem } = useCart();
  const { formatPrice } = useCurrency();

  const handleRemoveFromWishlist = async (productId: string) => {
    try {
      await removeFromWishlist(productId);
      console.log('💔 Product removed from wishlist');
    } catch (error) {
      console.error('Error removing from wishlist:', error);
    }
  };

  const handleAddToCart = async (item: any) => {
    try {
      await addItem({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        size: item.sizes?.[0] || 'One Size',
        color: item.colors?.[0] || 'Default'
      });
      console.log('✅ Product added to cart from wishlist');
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const handleClearWishlist = async () => {
    if (window.confirm('Are you sure you want to clear your wishlist?')) {
      try {
        await clearWishlist();
        console.log('🗑️ Wishlist cleared');
      } catch (error) {
        console.error('Error clearing wishlist:', error);
      }
    }
  };

  if (state.items.length === 0) {
    return (
      <div className="wishlist-page">
        <div className="container">
          <div className="wishlist-header">
            <h1>My Wishlist</h1>
            <p>Your favorite products</p>
          </div>
          
          <div className="empty-wishlist">
            <div className="empty-icon">💔</div>
            <h2>Your wishlist is empty</h2>
            <p>Start adding products you love to your wishlist!</p>
            <Link to="/" className="btn btn-primary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wishlist-page">
      <div className="container">
        <div className="wishlist-header">
          <div className="wishlist-title">
            <h1>My Wishlist</h1>
            <p>{state.itemCount} {state.itemCount === 1 ? 'item' : 'items'}</p>
          </div>
          
          {state.items.length > 0 && (
            <button 
              className="btn btn-outline clear-btn"
              onClick={handleClearWishlist}
            >
              Clear All
            </button>
          )}
        </div>

        <div className="wishlist-grid">
          {state.items.map((item) => (
            <div key={item.id} className="wishlist-item">
              <div className="item-image">
                <Link to={`/product/${item.id}`}>
                  <img 
                    src={item.image} 
                    alt={item.name}
                    loading="lazy"
                  />
                </Link>
                
                <button
                  className="remove-btn"
                  onClick={() => handleRemoveFromWishlist(item.id)}
                  title="Remove from wishlist"
                >
                  <span>×</span>
                </button>
              </div>

              <div className="item-info">
                <div className="item-brand">{item.brand}</div>
                <h3 className="item-name">
                  <Link to={`/product/${item.id}`}>
                    {item.name}
                  </Link>
                </h3>
                <div className="item-category">{item.category}</div>
                
                <div className="item-price">
                  {item.originalPrice && item.onSale ? (
                    <div className="price-container">
                      <span className="original-price">{formatPrice(item.originalPrice)}</span>
                      <span className="sale-price">{formatPrice(item.price)}</span>
                      <span className="save-amount">
                        Save ${item.originalPrice - item.price}
                      </span>
                    </div>
                  ) : (
                    <span className="current-price">{formatPrice(item.price)}</span>
                  )}
                </div>

                <div className="item-status">
                  {item.inStock ? (
                    <span className="in-stock">In Stock</span>
                  ) : (
                    <span className="out-of-stock">Out of Stock</span>
                  )}
                </div>

                <div className="item-actions">
                  {item.inStock ? (
                    <button
                      className="btn btn-primary add-to-cart-btn"
                      onClick={() => handleAddToCart(item)}
                    >
                      Add to Cart
                    </button>
                  ) : (
                    <button className="btn btn-secondary" disabled>
                      Out of Stock
                    </button>
                  )}
                  
                  <Link 
                    to={`/product/${item.id}`}
                    className="btn btn-outline view-btn"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="wishlist-footer">
          <div className="wishlist-summary">
            <p>Total items: <strong>{state.itemCount}</strong></p>
          </div>
          
          <div className="wishlist-actions">
            <Link to="/" className="btn btn-outline">
              Continue Shopping
            </Link>
            <Link to="/cart" className="btn btn-primary">
              View Cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Wishlist;

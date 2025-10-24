import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useCurrency } from '../../context/CurrencyContext';
import { getShippingDisplayText, getShippingDescription } from '../../utils/shipping';
import './Cart.css';

const Cart: React.FC = () => {
  const { state, updateQuantity, removeItem, clearCart } = useCart();
  const { formatPrice } = useCurrency();

  const handleQuantityChange = (id: string, size: string, color: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(id, size, color);
    } else {
      updateQuantity(id, size, color, newQuantity);
    }
  };

  const handleRemoveItem = (id: string, size: string, color: string) => {
    removeItem(id, size, color);
  };

  const handleClearCart = () => {
    clearCart();
  };

  if (state.items.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="cart-header">
            <h1 className="cart-title">Shopping Cart</h1>
          </div>
          
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added any items to your cart yet.</p>
            <Link to="/" className="btn btn-primary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-header">
          <h1 className="cart-title">Shopping Cart</h1>
          <p className="cart-subtitle">
            {state.itemCount} {state.itemCount === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>

        <div className="cart-content">
          <div className="cart-items">
            {state.items.map((item) => (
              <div key={`${item.id}-${item.size}-${item.color}`} className="cart-item">
                <div className="item-image">
                  <img src={item.image} alt={item.name} />
                </div>
                
                <div className="item-details">
                  <h3 className="item-name">{item.name}</h3>
                  <div className="item-variants">
                    <span className="item-size">Size: {item.size}</span>
                    <span className="item-color">Color: {item.color}</span>
                  </div>
                  <div className="item-price">{formatPrice(item.price)}</div>
                </div>

                <div className="item-quantity">
                  <label className="quantity-label">Quantity:</label>
                  <div className="quantity-controls">
                    <button
                      className="quantity-btn"
                      onClick={() => handleQuantityChange(item.id, item.size, item.color, item.quantity - 1)}
                    >
                      -
                    </button>
                    <span className="quantity-value">{item.quantity}</span>
                    <button
                      className="quantity-btn"
                      onClick={() => handleQuantityChange(item.id, item.size, item.color, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="item-total">
                  <div className="item-total-label">Total:</div>
                  <div className="item-total-price">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>

                <div className="item-actions">
                  <button
                    className="remove-btn"
                    onClick={() => handleRemoveItem(item.id, item.size, item.color)}
                    title="Remove item"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path 
                        d="M18 6L6 18M6 6L18 18" 
                        stroke="currentColor" 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <div className="summary-header">
              <h3>Order Summary</h3>
            </div>
            
            <div className="summary-details">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>{formatPrice(state.total)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping:</span>
                <span>{getShippingDisplayText(state.total)}</span>
              </div>
              <div className="summary-row">
                <span>Tax:</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="summary-divider"></div>
              <div className="summary-row summary-total">
                <span>Total:</span>
                <span>{formatPrice(state.totalWithShipping)}</span>
              </div>
            </div>
            
            {/* Shipping Info */}
            <div className="shipping-info">
              <p className="shipping-description">
                {getShippingDescription(state.total)}
              </p>
            </div>

            <div className="summary-actions">
              <Link to="/checkout" className="btn btn-primary checkout-btn">
                Proceed to Checkout
              </Link>
              <button 
                className="btn btn-outline clear-cart-btn"
                onClick={handleClearCart}
              >
                Clear Cart
              </button>
            </div>

            <div className="cart-continue">
              <Link to="/" className="continue-shopping">
                ← Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;



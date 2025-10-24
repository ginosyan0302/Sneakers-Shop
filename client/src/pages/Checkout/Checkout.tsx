import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import { orderAPI } from '../../services/api';
import { getShippingDisplayText, getShippingDescription } from '../../utils/shipping';
import './Checkout.css';

const Checkout: React.FC = () => {
  const { state, clearCart } = useCart();
  const { user, isAuthenticated, login, register } = useAuth();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();
  
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    email: '',
    paymentMethod: 'cash'
  });
  
  const [authData, setAuthData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: ''
  });

  // Автозаполнение данных пользователя
  useEffect(() => {
    if (isAuthenticated && user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || ''
      }));
    }
  }, [isAuthenticated, user]);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleAuthInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAuthData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (authMode === 'register') {
        await register(
          authData.name,
          authData.email,
          authData.password,
          authData.phone,
          authData.address
        );
        alert('✅ Registration successful! You can now complete your order.');
      } else {
        await login(authData.email, authData.password);
        alert('✅ Login successful!');
      }
      setShowAuthModal(false);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[\+]?[1-9][\d]{0,15}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.paymentMethod) {
      newErrors.paymentMethod = 'Payment method is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (state.items.length === 0) {
      alert('Your cart is empty');
      return;
    }

    setIsSubmitting(true);

    try {
      const orderData = {
        customer: {
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          email: formData.email.trim()
        },
        items: state.items.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          size: item.size,
          color: item.color
        })),
        paymentMethod: formData.paymentMethod
      };

      const response = await orderAPI.createOrder(orderData);
      
      // Clear cart after successful order
      clearCart();
      
      // Redirect to success page or show success message
      alert(`Order placed successfully! Order number: ${response.data.data.orderNumber}`);
      navigate('/');
      
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (state.items.length === 0) {
    return (
      <div className="checkout-page">
        <div className="container">
          <div className="checkout-header">
            <h1 className="checkout-title">Checkout</h1>
          </div>
          
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Add some items to your cart before proceeding to checkout.</p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/')}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <div className="checkout-header">
          <h1 className="checkout-title">Checkout</h1>
          <p className="checkout-subtitle">
            Complete your order in just a few steps
          </p>
        </div>

        <div className="checkout-content">
          <form className="checkout-form" onSubmit={handleSubmit}>
            {!isAuthenticated && (
              <div className="auth-prompt" style={{
                background: '#f5f5f5',
                padding: '20px',
                borderRadius: '12px',
                marginBottom: '24px',
                textAlign: 'center'
              }}>
                <p style={{ marginBottom: '12px', color: '#666' }}>
                  Have an account? Login to save time and track your orders!
                </p>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setAuthMode('login');
                    setShowAuthModal(true);
                  }}
                  style={{ marginRight: '12px' }}
                >
                  Login
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setAuthMode('register');
                    setShowAuthModal(true);
                  }}
                >
                  Register
                </button>
              </div>
            )}

            {isAuthenticated && (
              <div className="user-info" style={{
                background: '#e8f5e9',
                padding: '16px',
                borderRadius: '12px',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div>
                  <p style={{ margin: 0, fontWeight: 600, color: '#2e7d32' }}>
                    ✓ Logged in as {user?.name}
                  </p>
                  <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#666' }}>
                    {user?.email}
                  </p>
                </div>
              </div>
            )}

            <div className="form-section">
              <h2 className="section-title">Customer Information</h2>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name" className="form-label">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`form-input ${errors.name ? 'error' : ''}`}
                    placeholder="Enter your full name"
                  />
                  {errors.name && <span className="error-message">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="phone" className="form-label">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={`form-input ${errors.phone ? 'error' : ''}`}
                    placeholder="Enter your phone number"
                  />
                  {errors.phone && <span className="error-message">{errors.phone}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  placeholder="Enter your email address"
                />
                {errors.email && <span className="error-message">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="address" className="form-label">
                  Delivery Address *
                </label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className={`form-textarea ${errors.address ? 'error' : ''}`}
                  placeholder="Enter your complete delivery address"
                  rows={3}
                />
                {errors.address && <span className="error-message">{errors.address}</span>}
              </div>
            </div>

            <div className="form-section">
              <h2 className="section-title">Payment Method</h2>
              
              <div className="payment-options">
                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked={formData.paymentMethod === 'cash'}
                    onChange={handleInputChange}
                  />
                  <span className="payment-label">
                    <div className="payment-icon">💵</div>
                    <div>
                      <div className="payment-name">Cash on Delivery</div>
                      <div className="payment-description">Pay when your order arrives</div>
                    </div>
                  </span>
                </label>

                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={formData.paymentMethod === 'card'}
                    onChange={handleInputChange}
                  />
                  <span className="payment-label">
                    <div className="payment-icon">💳</div>
                    <div>
                      <div className="payment-name">Credit/Debit Card</div>
                      <div className="payment-description">Pay securely with your card</div>
                    </div>
                  </span>
                </label>

                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="bank_transfer"
                    checked={formData.paymentMethod === 'bank_transfer'}
                    onChange={handleInputChange}
                  />
                  <span className="payment-label">
                    <div className="payment-icon">🏦</div>
                    <div>
                      <div className="payment-name">Bank Transfer</div>
                      <div className="payment-description">Transfer to our bank account</div>
                    </div>
                  </span>
                </label>
              </div>
              {errors.paymentMethod && <span className="error-message">{errors.paymentMethod}</span>}
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => navigate('/cart')}
              >
                Back to Cart
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>
          </form>

          <div className="order-summary">
            <h2 className="summary-title">Order Summary</h2>
            
            <div className="summary-items">
              {state.items.map((item) => (
                <div key={`${item.id}-${item.size}-${item.color}`} className="summary-item">
                  <div className="item-image">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="item-details">
                    <div className="item-name">{item.name}</div>
                    <div className="item-variants">
                      Size: {item.size} | Color: {item.color}
                    </div>
                    <div className="item-quantity">Qty: {item.quantity}</div>
                  </div>
                  <div className="item-price">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div className="summary-totals">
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
          </div>
        </div>

        {/* Auth Modal */}
        {showAuthModal && (
          <div className="modal-overlay" onClick={() => setShowAuthModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{
              background: 'white',
              padding: '32px',
              borderRadius: '16px',
              maxWidth: '500px',
              width: '90%',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}>
              <div style={{ marginBottom: '24px', textAlign: 'center' }}>
                <h2 style={{ margin: '0 0 8px', fontSize: '24px' }}>
                  {authMode === 'login' ? 'Welcome Back!' : 'Create Account'}
                </h2>
                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
                  {authMode === 'login' 
                    ? 'Login to continue with your order' 
                    : 'Register to save your information'}
                </p>
              </div>

              <form onSubmit={handleAuthSubmit}>
                {authMode === 'register' && (
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={authData.name}
                      onChange={handleAuthInputChange}
                      className="form-input"
                      placeholder="Enter your name"
                      required
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}
                    />
                  </div>
                )}

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={authData.email}
                    onChange={handleAuthInputChange}
                    className="form-input"
                    placeholder="Enter your email"
                    required
                    style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}
                  />
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>
                    Password *
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={authData.password}
                    onChange={handleAuthInputChange}
                    className="form-input"
                    placeholder="Enter your password"
                    required
                    minLength={6}
                    style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}
                  />
                </div>

                {authMode === 'register' && (
                  <>
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>
                        Phone (optional)
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={authData.phone}
                        onChange={handleAuthInputChange}
                        className="form-input"
                        placeholder="Enter your phone"
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}
                      />
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>
                        Address (optional)
                      </label>
                      <input
                        type="text"
                        name="address"
                        value={authData.address}
                        onChange={handleAuthInputChange}
                        className="form-input"
                        placeholder="Enter your address"
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                  style={{ width: '100%', padding: '14px', marginTop: '24px' }}
                >
                  {isSubmitting ? 'Please wait...' : (authMode === 'login' ? 'Login' : 'Register')}
                </button>
              </form>

              <div style={{ marginTop: '24px', textAlign: 'center', paddingTop: '24px', borderTop: '1px solid #eee' }}>
                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
                  {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                  <button
                    type="button"
                    onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#007bff',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      padding: 0
                    }}
                  >
                    {authMode === 'login' ? 'Register here' : 'Login here'}
                  </button>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#999',
                  padding: '4px 8px'
                }}
              >
                ×
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;

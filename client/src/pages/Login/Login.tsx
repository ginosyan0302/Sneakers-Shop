import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../services/api';
import './Login.css';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already authenticated, redirect to profile
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/profile');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(''); // Clear error on input
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    // Email validation (allow admin username)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isAdminUsername = formData.email === 'admin';
    
    if (!emailRegex.test(formData.email) && !isAdminUsername) {
      setError('Please enter a valid email address');
      return;
    }

    try {
      setLoading(true);
      console.log('🔐 Logging in...', formData.email);
      
      // Check if it's admin credentials
      const isAdminEmail = formData.email === 'admin@minishop.com' || formData.email === 'admin';
      
      if (isAdminEmail) {
        // Try admin login
        try {
          const response = await adminAPI.login({
            username: formData.email === 'admin@minishop.com' ? 'admin' : formData.email,
            password: formData.password
          });
          
          localStorage.setItem('adminToken', response.data.data.token);
          console.log('✅ Admin login successful! Redirecting to admin panel...');
          navigate('/admin');
          return;
        } catch (adminError) {
          // If admin login fails, try regular user login
          console.log('Admin login failed, trying regular user login...');
        }
      }
      
      // Regular user login
      await login(formData.email, formData.password);
      
      console.log('✅ Login successful! Redirecting...');
      navigate('/profile');
    } catch (err: any) {
      console.error('❌ Login failed:', err);
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-box">
          <h1 className="login-title">Welcome Back</h1>
          <p className="login-subtitle">Sign in to your account</p>

          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com"
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                disabled={loading}
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary btn-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-small"></span>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="login-footer">
            <p>Don't have an account? <Link to="/register" className="link">Sign up</Link></p>
            <div className="admin-info">
              <p><strong>Admin Access:</strong></p>
              <p>Email: admin@minishop.com or admin</p>
              <p>Password: admin123</p>
            </div>
          </div>
        </div>

        {/* Decorative side */}
        <div className="login-decorative">
          <h2>Your Favorite Shoes Await</h2>
          <p>Sign in to access exclusive deals, track your orders, and manage your account.</p>
          <div className="decorative-features">
            <div className="feature-item">
              <span className="feature-icon">📦</span>
              <span>Track Orders</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">💳</span>
              <span>Faster Checkout</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🎁</span>
              <span>Exclusive Deals</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;


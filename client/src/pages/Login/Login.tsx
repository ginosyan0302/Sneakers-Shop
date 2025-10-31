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
    console.log('🔍 Login page loaded. isAuthenticated:', isAuthenticated);
    if (isAuthenticated) {
      console.log('🔍 User authenticated, redirecting to profile');
      navigate('/profile');
    }
  }, [isAuthenticated, navigate]);

  // Debug log
  React.useEffect(() => {
    console.log('✅ Login component rendered successfully');
  }, []);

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

    // STEP 1: Check for admin credentials FIRST - before ANY validation
    const rawEmail = formData.email?.trim() || '';
    const trimmedEmail = rawEmail.toLowerCase();
    const isAdmin = trimmedEmail === 'admin@minishop.com' || trimmedEmail === 'admin';

    console.log('🚨 ========== LOGIN START ==========');
    console.log('🚨 Raw email:', rawEmail);
    console.log('🚨 Trimmed:', trimmedEmail);
    console.log('🚨 Is admin?', isAdmin);

    // STEP 2: If admin, do ADMIN LOGIN ONLY
    if (isAdmin) {
      console.log('🚨 >>>>> ADMIN LOGIN PATH <<<<<');
      
      if (!formData.password) {
        setError('Password is required');
        return;
      }

      setLoading(true);
      
      try {
        const response = await adminAPI.login({
          username: 'admin',
          password: formData.password
        });
        
        console.log('✅ Admin login SUCCESS');
        localStorage.setItem('adminToken', response.data.data.token);
        setLoading(false);
        navigate('/admin');
        return; // STOP - no regular login
      } catch (adminError: any) {
        console.error('❌ Admin login FAILED:', adminError.response?.data || adminError.message);
        setError(adminError.response?.data?.message || 'Admin login failed. Check credentials.');
        setLoading(false);
        return; // STOP - no regular login
      }
    }

    // STEP 3: Regular user validation
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email) && formData.email !== 'admin') {
      setError('Please enter a valid email address');
      return;
    }

    // STEP 4: Regular user login
    console.log('🚨 >>>>> REGULAR USER LOGIN PATH <<<<<');
    try {
      setLoading(true);
      await login(formData.email, formData.password);
      console.log('✅ Regular login SUCCESS');
      navigate('/profile');
    } catch (err: any) {
      console.error('❌ Regular login FAILED:', err);
      setError(err.response?.data?.message || 'Login failed. Check credentials.');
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


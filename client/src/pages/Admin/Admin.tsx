import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { adminAPI, orderAPI, productAPI } from '../../services/api';
import { useCurrency } from '../../context/CurrencyContext';
import Users from './Users/Users';
import Products from './Products/Products';
import Orders from './Orders/Orders';
import './Admin.css';

interface AdminStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  newOrders?: number;
  inProgressOrders?: number;
  deliveredOrders?: number;
  cancelledOrders?: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  totalAmount: number;
  status: string;
  createdAt: string;
}

interface Product {
  _id: string;
  name: string;
  brand: string;
  price: number;
  inStock: boolean;
  stockQuantity: number;
}

const Admin: React.FC = () => {
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Get active tab from URL or default to dashboard
  const getActiveTabFromURL = () => {
    const path = location.pathname;
    if (path.includes('/admin/orders')) return 'orders';
    if (path.includes('/admin/products')) return 'products';
    if (path.includes('/admin/users')) return 'users';
    return 'dashboard';
  };
  
  const [activeTab, setActiveTab] = useState(getActiveTabFromURL());
  
  // Dashboard data
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    // Check if admin is already logged in
    const token = localStorage.getItem('adminToken');
    if (token) {
      setIsLoggedIn(true);
      fetchDashboardData();
    } else {
      // If no admin token, redirect to home page
      navigate('/');
    }
    
    // Update active tab when URL changes
    setActiveTab(getActiveTabFromURL());
  }, [location.pathname, navigate]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, ordersRes, productsRes] = await Promise.all([
        orderAPI.getOrderStats(),
        orderAPI.getOrders({ limit: 10 }),
        productAPI.getProducts({ limit: 10 })
      ]);
      
      setStats(statsRes.data.data);
      setOrders(ordersRes.data.data);
      setProducts(productsRes.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await adminAPI.login(loginData);
      localStorage.setItem('adminToken', response.data.data.token);
      setIsLoggedIn(true);
      fetchDashboardData();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false);
    setActiveTab('dashboard');
    navigate('/admin');
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'dashboard') {
      navigate('/admin');
    } else {
      navigate(`/admin/${tab}`);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await orderAPI.updateOrderStatus(orderId, newStatus);
      // Refresh orders
      const response = await orderAPI.getOrders({ limit: 10 });
      setOrders(response.data.data);
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="admin-login">
        <div className="login-container">
          <div className="login-header">
            <h1>Admin Login</h1>
            <p>Sign in to access the admin panel</p>
          </div>
          
          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="username" className="form-label">Username</label>
              <input
                type="text"
                id="username"
                value={loginData.username}
                onChange={(e) => setLoginData(prev => ({ ...prev, username: e.target.value }))}
                className="form-input"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <input
                type="password"
                id="password"
                value={loginData.password}
                onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                className="form-input"
                required
              />
            </div>
            
            {error && <div className="error-message">{error}</div>}
            
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
          
          <div className="login-info">
            <p><strong>Default Credentials:</strong></p>
            <p>Username: admin</p>
            <p>Password: admin123</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="container">
          <div className="admin-nav">
            <h1 className="admin-title">Admin Dashboard</h1>
            <div className="admin-actions">
              <button onClick={handleLogout} className="btn btn-outline">
                Logout
              </button>
            </div>
          </div>
          
          <div className="admin-tabs">
            <button 
              className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => handleTabChange('dashboard')}
            >
              Dashboard
            </button>
            <button 
              className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => handleTabChange('orders')}
            >
              Orders
            </button>
            <button 
              className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => handleTabChange('products')}
            >
              Products
            </button>
            <button 
              className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => handleTabChange('users')}
            >
              Users
            </button>
            <button 
              className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => handleTabChange('settings')}
            >
              Settings
            </button>
          </div>
        </div>
      </div>

      <div className="admin-content">
        <div className="container">
          {activeTab === 'dashboard' && (
            <div className="dashboard">
              <h2 className="section-title">Dashboard Overview</h2>
              
              {loading ? (
                <div className="loading">Loading dashboard data...</div>
              ) : stats ? (
                <>
                  <div className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-icon">📦</div>
                      <div className="stat-content">
                        <div className="stat-number">{stats.totalOrders}</div>
                        <div className="stat-label">Total Orders</div>
                      </div>
                    </div>
                    
                    <div className="stat-card">
                      <div className="stat-icon">📥</div>
                      <div className="stat-content">
                        <div className="stat-number">{stats.newOrders || stats.pendingOrders}</div>
                        <div className="stat-label">New Orders</div>
                      </div>
                    </div>
                    
                    <div className="stat-card">
                      <div className="stat-icon">✅</div>
                      <div className="stat-content">
                        <div className="stat-number">{stats.deliveredOrders || stats.completedOrders}</div>
                        <div className="stat-label">Delivered Orders</div>
                      </div>
                    </div>
                    
                    <div className="stat-card">
                      <div className="stat-icon">💰</div>
                      <div className="stat-content">
                        <div className="stat-number">${stats.totalRevenue.toFixed(2)}</div>
                        <div className="stat-label">Total Revenue</div>
                      </div>
                    </div>
                  </div>

                  <div className="dashboard-content">
                    <div className="dashboard-section">
                      <h3>Recent Orders</h3>
                      <div className="orders-table">
                        <div className="table-header">
                          <div className="table-cell">Order #</div>
                          <div className="table-cell">Customer</div>
                          <div className="table-cell">Amount</div>
                          <div className="table-cell">Status</div>
                          <div className="table-cell">Date</div>
                          <div className="table-cell">Actions</div>
                        </div>
                        {orders.map((order) => (
                          <div key={order._id} className="table-row">
                            <div className="table-cell">{order.orderNumber}</div>
                            <div className="table-cell">{order.customer.name}</div>
                            <div className="table-cell">{formatPrice(order.totalAmount)}</div>
                            <div className="table-cell">
                              <select 
                                value={order.status} 
                                onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                                className="status-select"
                              >
                                <option value="pending">Pending</option>
                                <option value="processing">Processing</option>
                                <option value="shipped">Shipped</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </div>
                            <div className="table-cell">{new Date(order.createdAt).toLocaleDateString()}</div>
                            <div className="table-cell">
                              <button className="btn btn-sm btn-outline">View</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="dashboard-section">
                      <h3>Low Stock Products</h3>
                      <div className="products-table">
                        <div className="table-header">
                          <div className="table-cell">Product</div>
                          <div className="table-cell">Brand</div>
                          <div className="table-cell">Stock</div>
                          <div className="table-cell">Price</div>
                          <div className="table-cell">Actions</div>
                        </div>
                        {products.filter(p => p.stockQuantity < 10).map((product) => (
                          <div key={product._id} className="table-row">
                            <div className="table-cell">{product.name}</div>
                            <div className="table-cell">{product.brand}</div>
                            <div className="table-cell">
                              <span className={`stock-badge ${product.stockQuantity < 5 ? 'low' : 'medium'}`}>
                                {product.stockQuantity}
                              </span>
                            </div>
                            <div className="table-cell">{formatPrice(product.price)}</div>
                            <div className="table-cell">
                              <button className="btn btn-sm btn-outline">Edit</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="error">Failed to load dashboard data</div>
              )}
            </div>
          )}

          {activeTab === 'orders' && <Orders />}

          {activeTab === 'products' && <Products />}

          {activeTab === 'users' && <Users />}

          {activeTab === 'settings' && (
            <div className="settings">
              <h2 className="section-title">Admin Settings</h2>
              
              <div className="settings-grid">
                <div className="settings-card">
                  <h3>Profile Information</h3>
                  <div className="settings-form">
                    <div className="form-group">
                      <label>Username</label>
                      <input type="text" value="admin" disabled className="form-input" />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input type="email" value="admin@minishop.com" className="form-input" />
                    </div>
                    <div className="form-group">
                      <label>Name</label>
                      <input type="text" value="Administrator" className="form-input" />
                    </div>
                    <button className="btn btn-primary">Update Profile</button>
                  </div>
                </div>

                <div className="settings-card">
                  <h3>Change Password</h3>
                  <div className="settings-form">
                    <div className="form-group">
                      <label>Current Password</label>
                      <input type="password" className="form-input" />
                    </div>
                    <div className="form-group">
                      <label>New Password</label>
                      <input type="password" className="form-input" />
                    </div>
                    <div className="form-group">
                      <label>Confirm New Password</label>
                      <input type="password" className="form-input" />
                    </div>
                    <button className="btn btn-primary">Change Password</button>
                  </div>
                </div>

                <div className="settings-card">
                  <h3>System Information</h3>
                  <div className="system-info">
                    <div className="info-item">
                      <span className="info-label">Database Status:</span>
                      <span className="info-value status-online">Online</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Server Status:</span>
                      <span className="info-value status-online">Running</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Last Backup:</span>
                      <span className="info-value">Today 12:00 AM</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Version:</span>
                      <span className="info-value">v1.0.0</span>
                    </div>
                  </div>
                </div>

                <div className="settings-card">
                  <h3>Quick Actions</h3>
                  <div className="quick-actions">
                    <button className="btn btn-outline">Export Data</button>
                    <button className="btn btn-outline">Clear Cache</button>
                    <button className="btn btn-outline">System Logs</button>
                    <button className="btn btn-danger">Reset Database</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;



import React, { useState, useEffect } from 'react';
import { adminAPI, orderAPI, productAPI } from '../../services/api';
import { useCurrency } from '../../context/CurrencyContext';
import './Admin.css';

interface AdminStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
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
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  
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
    }
  }, []);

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
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </button>
            <button 
              className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              Orders
            </button>
            <button 
              className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              Products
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
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon">📦</div>
                    <div className="stat-content">
                      <div className="stat-number">{stats.totalOrders}</div>
                      <div className="stat-label">Total Orders</div>
                    </div>
                  </div>
                  
                  <div className="stat-card">
                    <div className="stat-icon">⏳</div>
                    <div className="stat-content">
                      <div className="stat-number">{stats.pendingOrders}</div>
                      <div className="stat-label">Pending Orders</div>
                    </div>
                  </div>
                  
                  <div className="stat-card">
                    <div className="stat-icon">✅</div>
                    <div className="stat-content">
                      <div className="stat-number">{stats.completedOrders}</div>
                      <div className="stat-label">Completed Orders</div>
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
              ) : (
                <div className="error">Failed to load dashboard data</div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="orders-section">
              <h2 className="section-title">Recent Orders</h2>
              
              <div className="orders-table">
                <div className="table-header">
                  <div className="table-cell">Order #</div>
                  <div className="table-cell">Customer</div>
                  <div className="table-cell">Amount</div>
                  <div className="table-cell">Status</div>
                  <div className="table-cell">Date</div>
                  <div className="table-cell">Actions</div>
                </div>
                
                {orders.map(order => (
                  <div key={order._id} className="table-row">
                    <div className="table-cell">{order.orderNumber}</div>
                    <div className="table-cell">
                      <div>{order.customer.name}</div>
                      <div className="customer-email">{order.customer.email}</div>
                    </div>
                    <div className="table-cell">${order.totalAmount.toFixed(2)}</div>
                    <div className="table-cell">
                      <select 
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                        className="status-select"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div className="table-cell">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                    <div className="table-cell">
                      <button className="btn btn-sm btn-outline">
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="products-section">
              <h2 className="section-title">Products Management</h2>
              
              <div className="products-actions">
                <button className="btn btn-primary">
                  Add New Product
                </button>
              </div>
              
              <div className="products-grid">
                {products.map(product => (
                  <div key={product._id} className="product-card">
                    <div className="product-info">
                      <h3 className="product-name">{product.name}</h3>
                      <div className="product-brand">{product.brand}</div>
                      <div className="product-price">{formatPrice(product.price)}</div>
                      <div className="product-stock">
                        Stock: {product.stockQuantity} units
                      </div>
                      <div className={`product-status ${product.inStock ? 'in-stock' : 'out-of-stock'}`}>
                        {product.inStock ? 'In Stock' : 'Out of Stock'}
                      </div>
                    </div>
                    <div className="product-actions">
                      <button className="btn btn-sm btn-outline">Edit</button>
                      <button className="btn btn-sm btn-danger">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;



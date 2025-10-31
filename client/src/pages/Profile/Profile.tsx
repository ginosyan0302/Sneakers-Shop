import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import { userAPI } from '../../services/api';
import './Profile.css';

interface Order {
  _id: string;
  items: Array<{
    productName: string;
    productBrand: string;
    productImage: string;
    quantity: number;
    size: string;
    color: string;
    price: number;
  }>;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
}

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();
  const { formatPrice } = useCurrency();
  
  const [activeTab, setActiveTab] = useState<'profile' | 'orders'>('profile');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: ''
  });
  const [saveLoading, setSaveLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Load user data
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || ''
      });
    }
  }, [user]);

  // Load orders
  useEffect(() => {
    if (activeTab === 'orders' && isAuthenticated) {
      fetchOrders();
    }
  }, [activeTab, isAuthenticated]);

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      console.log('📦 Loading user orders...');
      
      const response = await userAPI.getMyOrders();
      setOrders(response.data.data || []);
      
      console.log('✅ Orders loaded:', response.data.data.length);
    } catch (error: any) {
      console.error('❌ Error loading orders:', error);
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    try {
      setSaveLoading(true);
      setMessage({ type: '', text: '' });
      
      console.log('💾 Updating profile...');
      
      await userAPI.updateProfile(formData);
      
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setEditMode(false);
      
      // Update localStorage
      if (user) {
        const updatedUser = { ...user, ...formData };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      
      console.log('✅ Profile updated');
    } catch (error: any) {
      console.error('❌ Error updating profile:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to update profile' 
      });
    } finally {
      setSaveLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getStatusBadgeClass = (status: string) => {
    const statusMap: { [key: string]: string } = {
      'New': 'status-pending',
      'In progress': 'status-confirmed',
      'Delivered': 'status-delivered',
      'Canceled': 'status-cancelled',
      // Legacy statuses support
      'pending': 'status-pending',
      'confirmed': 'status-confirmed',
      'shipped': 'status-shipped',
      'delivered': 'status-delivered',
      'cancelled': 'status-cancelled'
    };
    return statusMap[status] || 'status-pending';
  };

  const getStatusText = (status: string) => {
    const statusMap: { [key: string]: string } = {
      'New': 'New',
      'In progress': 'In Progress',
      'Delivered': 'Delivered',
      'Canceled': 'Canceled',
      // Legacy statuses support
      'pending': 'Pending',
      'confirmed': 'Confirmed',
      'shipped': 'Shipped',
      'delivered': 'Delivered',
      'cancelled': 'Cancelled'
    };
    return statusMap[status] || status;
  };

  if (authLoading) {
    return (
      <div className="profile-page">
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="profile-page">
      <div className="container">
        {/* Header */}
        <div className="profile-header">
          <div className="profile-header-content">
            <div className="profile-avatar">
              <span className="avatar-icon">{user.name.charAt(0).toUpperCase()}</span>
            </div>
            <div className="profile-header-info">
              <h1>Welcome, {user.name}!</h1>
              <p className="profile-email">{user.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-secondary">
            Logout
          </button>
        </div>

        {/* Tabs */}
        <div className="profile-tabs">
          <button
            className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            👤 My Profile
          </button>
          <button
            className={`tab ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            📦 My Orders {orders.length > 0 && `(${orders.length})`}
          </button>
        </div>

        {/* Content */}
        <div className="profile-content">
          {activeTab === 'profile' && (
            <div className="profile-info-section">
              <div className="section-header">
                <h2>Personal Information</h2>
                {!editMode && (
                  <button onClick={() => setEditMode(true)} className="btn btn-secondary">
                    Edit Profile
                  </button>
                )}
              </div>

              {message.text && (
                <div className={`message ${message.type}`}>
                  {message.type === 'success' ? '✅' : '⚠️'} {message.text}
                </div>
              )}

              <div className="profile-form">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!editMode}
                  />
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="disabled-field"
                  />
                  <small>Email cannot be changed</small>
                </div>

                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                    disabled={!editMode}
                  />
                </div>

                <div className="form-group">
                  <label>Address</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter your delivery address"
                    disabled={!editMode}
                    rows={3}
                  />
                </div>

                {editMode && (
                  <div className="form-actions">
                    <button
                      onClick={handleSave}
                      className="btn btn-primary"
                      disabled={saveLoading}
                    >
                      {saveLoading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      onClick={() => {
                        setEditMode(false);
                        setFormData({
                          name: user.name || '',
                          phone: user.phone || '',
                          address: user.address || ''
                        });
                        setMessage({ type: '', text: '' });
                      }}
                      className="btn btn-secondary"
                      disabled={saveLoading}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="orders-section">
              <h2>Order History</h2>

              {loadingOrders ? (
                <div className="loading">
                  <div className="spinner"></div>
                  <p>Loading orders...</p>
                </div>
              ) : orders.length > 0 ? (
                <div className="orders-list">
                  {orders.map((order) => (
                    <div key={order._id} className="order-card">
                      <div className="order-header">
                        <div className="order-info">
                          <span className="order-id">Order #{order._id.slice(-8)}</span>
                          <span className="order-date">
                            {new Date(order.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                        <span className={`status-badge ${getStatusBadgeClass(order.status)}`}>
                          {getStatusText(order.status)}
                        </span>
                      </div>

                      <div className="order-items">
                        {order.items.map((item, index) => (
                          <div key={index} className="order-item">
                            <div className="item-image">
                              {item.productImage ? (
                                <img src={item.productImage} alt={item.productName} />
                              ) : (
                                <div className="no-image">👟</div>
                              )}
                            </div>
                            <div className="item-details">
                              <h4>{item.productName}</h4>
                              <p>{item.productBrand}</p>
                              <p className="item-specs">
                                Size: {item.size} | Color: {item.color} | Qty: {item.quantity}
                              </p>
                            </div>
                            <div className="item-price">
                              {formatPrice(item.price * item.quantity)}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="order-footer">
                        <div className="order-payment">
                          <span>Payment: {order.paymentMethod}</span>
                        </div>
                        <div className="order-total">
                          <strong>Total: ${order.totalAmount.toFixed(2)}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">📦</div>
                  <h3>No orders yet</h3>
                  <p>Start shopping to see your orders here!</p>
                  <button onClick={() => navigate('/')} className="btn btn-primary">
                    Start Shopping
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;


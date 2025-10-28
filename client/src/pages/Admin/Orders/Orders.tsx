import React, { useState, useEffect } from 'react';
import { orderAPI } from '../../../services/api';
import { useCurrency } from '../../../context/CurrencyContext';
import './Orders.css';

interface Order {
  _id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  items: Array<{
    product: {
      _id: string;
      name: string;
      brand: string;
      price: number;
      images: string[];
    };
    quantity: number;
    size: string;
    color: string;
  }>;
  totalAmount: number;
  status: 'New' | 'In progress' | 'Delivered' | 'Canceled';
  paymentStatus: 'Paid' | 'Pending' | 'Failed';
  paymentMethod: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

const Orders: React.FC = () => {
  const { formatPrice } = useCurrency();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [currentPage, searchTerm, statusFilter, paymentStatusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: currentPage,
        limit: 10
      };
      
      if (searchTerm) params.search = searchTerm;
      if (statusFilter) params.status = statusFilter;
      if (paymentStatusFilter) params.paymentStatus = paymentStatusFilter;

      const response = await orderAPI.getOrders(params);
      setOrders(response.data.data);
      setTotalPages(response.data.pagination?.totalPages || 1);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await orderAPI.updateOrderStatus(orderId, newStatus);
      fetchOrders();
    } catch (error: any) {
      console.error('Error updating order status:', error);
      setError(error.response?.data?.message || 'Failed to update order status');
    }
  };

  const handlePaymentStatusChange = async (orderId: string, newPaymentStatus: string) => {
    try {
      await orderAPI.updateOrderPaymentStatus(orderId, newPaymentStatus);
      fetchOrders();
    } catch (error: any) {
      console.error('Error updating payment status:', error);
      setError(error.response?.data?.message || 'Failed to update payment status');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;

    try {
      await orderAPI.deleteOrder(orderId);
      fetchOrders();
    } catch (error: any) {
      console.error('Error deleting order:', error);
      setError(error.response?.data?.message || 'Failed to delete order');
    }
  };

  const handleViewDetails = async (orderId: string) => {
    try {
      const response = await orderAPI.getOrder(orderId);
      setSelectedOrder(response.data.data);
      setShowDetailsModal(true);
    } catch (error: any) {
      console.error('Error fetching order details:', error);
      setError(error.response?.data?.message || 'Failed to load order details');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'New': return '#3498db';
      case 'In progress': return '#f39c12';
      case 'Delivered': return '#27ae60';
      case 'Canceled': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'Paid': return '#27ae60';
      case 'Pending': return '#f39c12';
      case 'Failed': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="orders-management">
      <div className="orders-header">
        <h2 className="section-title">Orders Management</h2>
        
        <div className="orders-filters">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-group">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
            >
              <option value="">All Statuses</option>
              <option value="New">New</option>
              <option value="In progress">In Progress</option>
              <option value="Delivered">Delivered</option>
              <option value="Canceled">Canceled</option>
            </select>
            
            <select
              value={paymentStatusFilter}
              onChange={(e) => setPaymentStatusFilter(e.target.value)}
              className="filter-select"
            >
              <option value="">All Payment Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError('')} className="close-error">×</button>
        </div>
      )}

      <div className="orders-table">
        <div className="table-header">
          <div className="table-cell">Order ID</div>
          <div className="table-cell">Customer</div>
          <div className="table-cell">Date</div>
          <div className="table-cell">Total Amount</div>
          <div className="table-cell">Payment Status</div>
          <div className="table-cell">Order Status</div>
          <div className="table-cell">Actions</div>
        </div>

        {loading ? (
          <div className="loading">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="no-data">No orders found</div>
        ) : (
          orders.map(order => (
            <div key={order._id} className="table-row">
              <div className="table-cell">
                <div className="order-id">{order.orderNumber}</div>
              </div>
              
              <div className="table-cell">
                <div className="customer-info">
                  <div className="customer-name">{order.customer.name}</div>
                  <div className="customer-email">{order.customer.email}</div>
                  <div className="customer-phone">{order.customer.phone}</div>
                </div>
              </div>
              
              <div className="table-cell">
                <div className="order-date">{formatDate(order.createdAt)}</div>
              </div>
              
              <div className="table-cell">
                <div className="total-amount">{formatPrice(order.totalAmount)}</div>
              </div>
              
              <div className="table-cell">
                <select
                  value={order.paymentStatus}
                  onChange={(e) => handlePaymentStatusChange(order._id, e.target.value)}
                  className="status-select"
                  style={{ color: getPaymentStatusColor(order.paymentStatus) }}
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
              
              <div className="table-cell">
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order._id, e.target.value)}
                  className="status-select"
                  style={{ color: getStatusColor(order.status) }}
                >
                  <option value="New">New</option>
                  <option value="In progress">In Progress</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Canceled">Canceled</option>
                </select>
              </div>
              
              <div className="table-cell">
                <div className="action-buttons">
                  <button 
                    onClick={() => handleViewDetails(order._id)}
                    className="btn btn-sm btn-outline"
                  >
                    View Details
                  </button>
                  <button 
                    onClick={() => handleDeleteOrder(order._id)}
                    className="btn btn-sm btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="btn btn-outline"
          >
            Previous
          </button>
          
          <span className="page-info">
            Page {currentPage} of {totalPages}
          </span>
          
          <button 
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="btn btn-outline"
          >
            Next
          </button>
        </div>
      )}

      {/* Order Details Modal */}
      {showDetailsModal && selectedOrder && (
        <div className="order-details-modal">
          <div className="modal-container">
            <div className="modal-header">
              <h3>Order Details - {selectedOrder.orderNumber}</h3>
              <button 
                onClick={() => setShowDetailsModal(false)}
                className="close-btn"
              >
                ×
              </button>
            </div>

            <div className="modal-content">
              <div className="order-info-section">
                <h4>Customer Information</h4>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Name:</label>
                    <span>{selectedOrder.customer.name}</span>
                  </div>
                  <div className="info-item">
                    <label>Email:</label>
                    <span>{selectedOrder.customer.email}</span>
                  </div>
                  <div className="info-item">
                    <label>Phone:</label>
                    <span>{selectedOrder.customer.phone}</span>
                  </div>
                  <div className="info-item">
                    <label>Address:</label>
                    <span>{selectedOrder.customer.address}</span>
                  </div>
                </div>
              </div>

              <div className="order-info-section">
                <h4>Order Information</h4>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Order Date:</label>
                    <span>{formatDate(selectedOrder.createdAt)}</span>
                  </div>
                  <div className="info-item">
                    <label>Payment Method:</label>
                    <span>{selectedOrder.paymentMethod}</span>
                  </div>
                  <div className="info-item">
                    <label>Payment Status:</label>
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: getPaymentStatusColor(selectedOrder.paymentStatus) }}
                    >
                      {selectedOrder.paymentStatus}
                    </span>
                  </div>
                  <div className="info-item">
                    <label>Order Status:</label>
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(selectedOrder.status) }}
                    >
                      {selectedOrder.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="order-info-section">
                <h4>Order Items</h4>
                <div className="items-list">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="item-card">
                      <div className="item-image">
                        {item.product.images && item.product.images.length > 0 ? (
                          <img src={item.product.images[0]} alt={item.product.name} />
                        ) : (
                          <div className="no-image">No Image</div>
                        )}
                      </div>
                      <div className="item-details">
                        <div className="item-name">{item.product.name}</div>
                        <div className="item-brand">{item.product.brand}</div>
                        <div className="item-specs">
                          Size: {item.size} | Color: {item.color} | Qty: {item.quantity}
                        </div>
                        <div className="item-price">{formatPrice(item.product.price)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="order-info-section">
                <h4>Order Summary</h4>
                <div className="summary-grid">
                  <div className="summary-item">
                    <label>Total Amount:</label>
                    <span className="total-price">{formatPrice(selectedOrder.totalAmount)}</span>
                  </div>
                  {selectedOrder.notes && (
                    <div className="summary-item notes">
                      <label>Notes:</label>
                      <span>{selectedOrder.notes}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button 
                onClick={() => setShowDetailsModal(false)}
                className="btn btn-outline"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
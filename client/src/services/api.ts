import axios from 'axios';

/**
 * Ավտոմատ IP հասցե հայտնաբերում
 * Եթե REACT_APP_API_URL չկա, փորձում ենք հայտնաբերել IP-ն
 */
function getApiBaseURL(): string {
  // Եթե .env-ում կա REACT_APP_API_URL, օգտագործում ենք այն
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  
  // Եթե .env-ում կա REACT_APP_NETWORK_IP, օգտագործում ենք այն
  if (process.env.REACT_APP_NETWORK_IP) {
    const port = window.location.port === '3000' ? '5000' : window.location.port;
    return `http://${process.env.REACT_APP_NETWORK_IP}:${port}/api`;
  }
  
  // Եթե բրաուզերը արդեն IP հասցեով բացված է (ոչ localhost)
  const currentHost = window.location.hostname;
  if (currentHost !== 'localhost' && currentHost !== '127.0.0.1') {
    const port = window.location.port === '3000' ? '5000' : window.location.port;
    return `http://${currentHost}:${port}/api`;
  }
  
  // Վերադարձնում ենք localhost (default)
  return 'http://localhost:5000/api';
}

// API Base URL
const API_BASE_URL = getApiBaseURL();

// Log API URL for debugging (only in development)
if (process.env.NODE_ENV === 'development') {
  console.log('🔌 API Base URL:', API_BASE_URL);
}

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Check if this is admin, orders or products request
    const isAdminRoute = config.url?.includes('/admin');
    const isMyOrdersRoute = config.url?.includes('/orders/my-orders');
    const isOrderRoute = config.url?.includes('/orders');
    const isProductRoute = config.url?.includes('/products');
    
    let token = null;
    
    if (isAdminRoute) {
      // For admin routes - adminToken
      token = localStorage.getItem('adminToken');
    } else if (isMyOrdersRoute) {
      // For /orders/my-orders - userToken (user wants to see their own orders)
      token = localStorage.getItem('userToken');
    } else if (isOrderRoute || isProductRoute) {
      // For other orders and products routes - adminToken (admin management)
      token = localStorage.getItem('adminToken');
    } else {
      // For others - userToken
      token = localStorage.getItem('userToken');
    }
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 [API Request] Token added for:', config.url, 'Token:', token.substring(0, 20) + '...');
    } else {
      console.log('⚠️  [API Request] No token for:', config.url);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAdminRoute = error.config?.url?.includes('/admin');
      const isMyOrdersRoute = error.config?.url?.includes('/orders/my-orders');
      const isOrderRoute = error.config?.url?.includes('/orders');
      const isProductRoute = error.config?.url?.includes('/products');
      
      if (isAdminRoute) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin';
      } else if (isMyOrdersRoute) {
        // For my-orders, clear user token
        localStorage.removeItem('userToken');
        localStorage.removeItem('user');
        // Don't redirect - let the component handle it
      } else if (isOrderRoute || isProductRoute) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin';
      } else {
        localStorage.removeItem('userToken');
        localStorage.removeItem('user');
        // Don't redirect for users - just show error
      }
    }
    return Promise.reject(error);
  }
);

// Product API
export const productAPI = {
  // Get all products with filters
  getProducts: (params?: {
    page?: number;
    limit?: number;
    category?: string;
    brand?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: string;
  }) => api.get('/products', { params }),

  // Get single product
  getProduct: (id: string) => api.get(`/products/${id}`),

  // Get featured products
  getFeaturedProducts: () => api.get('/products/featured'),

  // Get categories
  getCategories: () => api.get('/products/categories'),

  // Create product (admin only)
  createProduct: (formData: FormData) => api.post('/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),

  // Update product (admin only)
  updateProduct: (id: string, formData: FormData) => api.put(`/products/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),

  // Delete product (admin only)
  deleteProduct: (id: string) => api.delete(`/products/${id}`),
};

// Order API
export const orderAPI = {
  // Create order
  createOrder: (orderData: {
    customer: {
      name: string;
      phone: string;
      address: string;
      email: string;
    };
    items: Array<{
      productId: string;
      quantity: number;
      size: string;
      color: string;
    }>;
    paymentMethod: string;
    notes?: string;
  }) => api.post('/orders', orderData),

  // Get all orders (admin only)
  getOrders: (params?: {
    page?: number;
    limit?: number;
    status?: string;
    sortBy?: string;
    sortOrder?: string;
  }) => api.get('/orders', { params }),

  // Get single order (admin only)
  getOrder: (id: string) => api.get(`/orders/${id}`),

  // Update order status (admin only)
  updateOrderStatus: (id: string, status: string) => api.put(`/orders/${id}/status`, { status }),

  // Update order payment status (admin only)
  updateOrderPaymentStatus: (id: string, paymentStatus: string) => 
    api.put(`/orders/${id}/payment-status`, { paymentStatus }),

  // Delete order (admin only)
  deleteOrder: (id: string) => api.delete(`/orders/${id}`),

  // Get order statistics (admin only)
  getOrderStats: () => api.get('/orders/stats'),
};

// User API
export const userAPI = {
  // Register
  register: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
  }) => api.post('/users/register', data),

  // Login
  login: (credentials: { email: string; password: string }) =>
    api.post('/users/login', credentials),

  // Get profile
  getProfile: () => api.get('/users/profile'),

  // Update profile
  updateProfile: (data: {
    name?: string;
    phone?: string;
    address?: string;
  }) => api.put('/users/profile', data),

  // Get user's orders
  getMyOrders: () => api.get('/orders/my-orders'),
};

// Admin API
export const adminAPI = {
  // Login
  login: (credentials: { username: string; password: string }) =>
    api.post('/admin/login', credentials),

  // Get profile
  getProfile: () => api.get('/admin/profile'),

  // Update profile
  updateProfile: (data: {
    username?: string;
    email?: string;
    currentPassword?: string;
    newPassword?: string;
  }) => api.put('/admin/profile', data),

  // Create admin (super admin only)
  createAdmin: (data: {
    username: string;
    email: string;
    password: string;
    role?: string;
  }) => api.post('/admin/create', data),

  // Get all admins (super admin only)
  getAllAdmins: () => api.get('/admin/all'),

  // Deactivate admin (super admin only)
  deactivateAdmin: (id: string) => api.put(`/admin/${id}/deactivate`),

  // Get all users (admin only)
  getAllUsers: (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) => api.get('/admin/users', { params }),

  // Delete user (admin only)
  deleteUser: (userId: string) => api.delete(`/admin/users/${userId}`),
};

// Utility functions
export const formatPrice = (price: number): string => {
  return `$${price.toFixed(2)}`;
};

export const formatDate = (date: string | Date): string => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export default api;

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle responses
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth on 401
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  getProfile: () => apiClient.get('/auth/profile'),
  updateProfile: (data) => apiClient.put('/auth/profile', data),
  changePassword: (data) => apiClient.post('/auth/change-password', data),
};

// Products API
export const productsAPI = {
  getAll: (params) => apiClient.get('/products', { params }),
  getById: (id) => apiClient.get(`/products/${id}`),
  getByCategory: (categoryId) => apiClient.get(`/products/category/${categoryId}`),
  getReviews: (id) => apiClient.get(`/products/${id}/reviews`),
  addReview: (id, data) => apiClient.post(`/products/${id}/reviews`, data),
};

// Cart API
export const cartAPI = {
  getCart: () => apiClient.get('/cart'),
  addToCart: (data) => apiClient.post('/cart/add', data),
  updateItem: (itemId, data) => apiClient.put(`/cart/${itemId}`, data),
  removeItem: (itemId) => apiClient.delete(`/cart/${itemId}`),
  clearCart: () => apiClient.delete('/cart'),
};

// Orders API
export const ordersAPI = {
  create: (data) => apiClient.post('/orders', data),
  getMyOrders: () => apiClient.get('/orders'),
  getById: (id) => apiClient.get(`/orders/${id}`),
  cancel: (id) => apiClient.put(`/orders/${id}/cancel`),
};

// Admin API
export const adminAPI = {
  getDashboard: () => apiClient.get('/admin/dashboard'),
  getProducts: () => apiClient.get('/admin/products'),
  createProduct: (data) => apiClient.post('/admin/products', data),
  updateProduct: (id, data) => apiClient.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => apiClient.delete(`/admin/products/${id}`),
  getCategories: () => apiClient.get('/admin/categories'),
  createCategory: (data) => apiClient.post('/admin/categories', data),
  updateCategory: (id, data) => apiClient.put(`/admin/categories/${id}`, data),
  deleteCategory: (id) => apiClient.delete(`/admin/categories/${id}`),
  getInventory: () => apiClient.get('/admin/inventory'),
  updateInventory: (productId, data) => apiClient.put(`/admin/inventory/${productId}`, data),
  getAllOrders: () => apiClient.get('/admin/orders'),
  updateOrderStatus: (id, data) => apiClient.put(`/admin/orders/${id}/status`, data),
  getSalesReport: () => apiClient.get('/admin/reports/sales'),
  getProductReport: () => apiClient.get('/admin/reports/products'),
  getRevenueReport: () => apiClient.get('/admin/reports/revenue'),
  getUsers: () => apiClient.get('/admin/users'),
  updateUserRole: (id, data) => apiClient.put(`/admin/users/${id}/role`, data),
};

export default apiClient;

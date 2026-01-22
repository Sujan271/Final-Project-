import axios from 'axios';
import { dummyProducts } from '../data/dummyProducts';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper function to simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Use dummy data for frontend-only mode
const USE_DUMMY_DATA = false; // Set to false to use real backend API

export const productService = {
  getAllProducts: async (admin = false) => {
    if (USE_DUMMY_DATA) {
      await delay(300); // Simulate network delay
      return { data: admin ? dummyProducts : dummyProducts.filter(p => p.active) };
    }
    return api.get(`/products${admin ? '?admin=true' : ''}`);
  },

  getProductById: async (id) => {
    if (USE_DUMMY_DATA) {
      await delay(300);
      const product = dummyProducts.find(p => p.id === parseInt(id) && p.active);
      if (!product) {
        throw new Error('Product not found');
      }
      return { data: product };
    }
    return api.get(`/products/${id}`);
  },

  getProductsByCategory: async (category) => {
    if (USE_DUMMY_DATA) {
      await delay(300);
      return {
        data: dummyProducts.filter(p =>
          p.category === category && p.active
        )
      };
    }
    return api.get(`/products/category/${category}`);
  },

  searchProducts: async (keyword) => {
    if (USE_DUMMY_DATA) {
      await delay(300);
      const lowerKeyword = keyword.toLowerCase();
      return {
        data: dummyProducts.filter(p =>
          p.active && (
            p.name.toLowerCase().includes(lowerKeyword) ||
            p.description.toLowerCase().includes(lowerKeyword) ||
            p.category.toLowerCase().includes(lowerKeyword)
          )
        )
      };
    }
    return api.get(`/products/search?keyword=${keyword}`);
  },

  createProduct: (product) => {
    if (USE_DUMMY_DATA) {
      // For demo purposes, just return the product
      return Promise.resolve({ data: product });
    }
    return api.post('/products', product);
  },

  updateProduct: (id, product) => {
    if (USE_DUMMY_DATA) {
      return Promise.resolve({ data: { ...product, id: parseInt(id) } });
    }
    return api.put(`/products/${id}`, product);
  },

  deleteProduct: (id) => {
    if (USE_DUMMY_DATA) {
      return Promise.resolve({ data: {} });
    }
    return api.delete(`/products/${id}`);
  },

  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  requestOtp: async (email, name) => {
    return api.post('/users/signup/request-otp', { email, name });
  },

  requestOrderOtp: async (email, name) => {
    return api.post('/users/order/request-otp', { email, name });
  },

  verifyOtp: async (email, otp) => {
    return api.post('/users/signup/verify-otp', { email, otp });
  },

  register: async (userData) => {
    return api.post('/users/signup/register', userData);
  },

  login: async (email, password) => {
    return api.post('/users/login', { email, password });
  },

  requestPasswordReset: async (email) => {
    return api.post('/users/forgot-password/request', { email });
  },

  verifyResetOtp: async (email, otp) => {
    return api.post('/users/forgot-password/verify', { email, otp });
  },

  resetPassword: async (email, otp, newPassword) => {
    return api.post('/users/forgot-password/reset', { email, otp, newPassword });
  },

  getAllUsers: async () => {
    return api.get('/users');
  },

  deleteUser: async (id) => {
    return api.delete(`/users/${id}`);
  },

  updateUserStatus: async (id, status) => {
    return api.put(`/users/${id}/status`, { status });
  },

  updateUser: async (id, userData) => {
    return api.put(`/users/${id}`, userData);
  },

  createOrder: async (orderData) => {
    return api.post('/orders', orderData);
  },

  getOrders: async (userId = null) => {
    const url = userId ? `/orders?userId=${userId}` : '/orders';
    return api.get(url);
  },

  getOrderById: async (id) => {
    return api.get(`/orders/${id}`);
  },

  getAssignedOrders: async (deliveryPersonId) => {
    return api.get(`/orders/assigned/${deliveryPersonId}`);
  },

  assignOrderToDelivery: async (orderId, deliveryPersonId) => {
    return api.put(`/orders/${orderId}/assign`, { deliveryPersonId });
  },

  updateOrderStatus: async (id, status) => {
    return api.put(`/orders/${id}/status`, { status });
  },

  cancelOrder: async (id) => {
    return api.put(`/orders/${id}/cancel`);
  },

  updateUserLocation: async (id, latitude, longitude) => {
    return api.put(`/users/${id}/location`, { latitude, longitude });
  },

  getUser: async (id) => {
    return api.get(`/users/${id}`);
  },

  // Cart methods
  getCart: (userId) => api.get(`/cart/${userId}`),
  addToCart: (userId, productId, quantity) => api.post(`/cart/${userId}/add`, { productId, quantity }),
  updateCartQuantity: (userId, productId, quantity) => api.put(`/cart/${userId}/update`, { productId, quantity }),
  removeFromCart: (userId, productId) => api.delete(`/cart/${userId}/remove/${productId}`),
  clearCart: (userId) => api.delete(`/cart/${userId}/clear`),

  // Review methods
  addReview: (data) => api.post('/reviews/add', data),
  getProductReviews: (productId) => api.get(`/reviews/product/${productId}`),
  getAllReviews: () => api.get('/reviews/admin/all'),
  deleteReview: (id) => api.delete(`/reviews/${id}`),

  // Chat methods
  sendMessage: (data) => api.post('/chat/send', data),
  getAdminId: () => api.get('/chat/admin-id'),
  getConversation: (userId, adminId) => api.get(`/chat/messages/${userId}/${adminId}`),
  getAdminConversations: (adminId) => api.get(`/chat/admin/conversations/${adminId}`),
  markMessagesRead: (receiverId) => api.put(`/chat/read/${receiverId}`),
  changePassword: (id, data) => api.put(`/users/${id}/password`, data),
};

// Export OTP and user methods directly for easier access
api.requestOtp = productService.requestOtp;
api.requestOrderOtp = productService.requestOrderOtp;
api.verifyOtp = productService.verifyOtp;
api.uploadImage = productService.uploadImage;
api.register = productService.register;
api.login = productService.login;
api.requestPasswordReset = productService.requestPasswordReset;
api.verifyResetOtp = productService.verifyResetOtp;
api.resetPassword = productService.resetPassword;
api.getAllUsers = productService.getAllUsers;
api.deleteUser = productService.deleteUser;
api.updateUser = productService.updateUser;
api.updateUserStatus = productService.updateUserStatus;
api.createOrder = productService.createOrder;
api.getOrders = productService.getOrders;
api.getOrderById = productService.getOrderById;
api.getAssignedOrders = productService.getAssignedOrders;
api.assignOrderToDelivery = productService.assignOrderToDelivery;
api.updateOrderStatus = productService.updateOrderStatus;
api.cancelOrder = productService.cancelOrder;
api.updateUserLocation = productService.updateUserLocation;
api.getUser = productService.getUser;
api.getCart = productService.getCart;
api.addToCart = productService.addToCart;
api.updateCartQuantity = productService.updateCartQuantity;
api.removeFromCart = productService.removeFromCart;
api.clearCart = productService.clearCart;

// Review methods assignment
api.addReview = productService.addReview;
api.getProductReviews = productService.getProductReviews;
api.getAllReviews = productService.getAllReviews;
api.deleteReview = productService.deleteReview;

// Chat methods assignment
api.sendMessage = productService.sendMessage;
api.getAdminId = productService.getAdminId;
api.getConversation = productService.getConversation;
api.getAdminConversations = productService.getAdminConversations;
api.markMessagesRead = productService.markMessagesRead;

export default api;

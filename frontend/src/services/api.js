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

  setPassword: async (email, name, password) => {
    return api.post('/users/signup/set-password', { email, name, password });
  },

  login: async (email, password) => {
    return api.post('/users/login', { email, password });
  },

  getAllUsers: async () => {
    return api.get('/users');
  },

  deleteUser: async (id) => {
    return api.delete(`/users/${id}`);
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

  // Cart methods
  getCart: (userId) => api.get(`/cart/${userId}`),
  addToCart: (userId, productId, quantity) => api.post(`/cart/${userId}/add`, { productId, quantity }),
  updateCartQuantity: (userId, productId, quantity) => api.put(`/cart/${userId}/update`, { productId, quantity }),
  removeFromCart: (userId, productId) => api.delete(`/cart/${userId}/remove/${productId}`),
  clearCart: (userId) => api.delete(`/cart/${userId}/clear`),
};

// Export OTP and user methods directly for easier access
api.requestOtp = productService.requestOtp;
api.requestOrderOtp = productService.requestOrderOtp;
api.verifyOtp = productService.verifyOtp;
api.setPassword = productService.setPassword;
api.login = productService.login;
api.getAllUsers = productService.getAllUsers;
api.deleteUser = productService.deleteUser;
api.createOrder = productService.createOrder;
api.getOrders = productService.getOrders;
api.getOrderById = productService.getOrderById;
api.getCart = productService.getCart;
api.addToCart = productService.addToCart;
api.updateCartQuantity = productService.updateCartQuantity;
api.removeFromCart = productService.removeFromCart;
api.clearCart = productService.clearCart;

export default api;

import axios from 'axios';
import { getToken } from '../utils/storage';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001/api').replace(/\/+$/, '');

const api = axios.create({ baseURL: API_URL, timeout: 15000 });

// Attach the JWT to every request once the user is logged in.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A 401 on anything except the login call means the session is no longer valid.
// AuthProvider registers a handler so the UI can log out in one place.
let onUnauthorized = null;
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLogin) onUnauthorized?.();
    return Promise.reject(error);
  },
);

// Every endpoint wraps its payload as { success, message, data }.
const unwrap = (response) => response.data.data;

// Auth
export const login = (email, password) => api.post('/auth/login', { email, password }).then(unwrap);
export const getProfile = () => api.get('/auth/profile').then(unwrap);
export const updateProfile = (updates) => api.put('/auth/profile', updates).then(unwrap);

// Catalogue
export const getProducts = (params, config) => api.get('/products', { params, ...config }).then(unwrap);
// The API returns the product directly under `data`; the brief documents
// `data.product`. Accept both so the client survives either shape.
export const getProduct = (id, config) =>
  api.get(`/products/${encodeURIComponent(id)}`, config).then((response) => {
    const data = unwrap(response);
    return data.product ?? data;
  });
export const getCategories = (config) => api.get('/categories', config).then(unwrap);

// Cart
export const getCart = () => api.get('/cart').then(unwrap);
export const addToCart = (productId, quantity = 1) => api.post('/cart', { productId, quantity }).then(unwrap);
export const updateCartItem = (productId, quantity) =>
  api.put(`/cart/${encodeURIComponent(productId)}`, { quantity }).then(unwrap);
export const removeFromCart = (productId) => api.delete(`/cart/${encodeURIComponent(productId)}`);
export const clearCart = () => api.delete('/cart');

// Orders
export const getOrders = (config) => api.get('/orders', config).then(unwrap);
export const createOrder = (order) => api.post('/orders', order).then(unwrap);

export default api;

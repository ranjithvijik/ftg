import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor to handle errors
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.detail || 'Something went wrong'
    return Promise.reject({ ...error, message })
  }
)

const api = {
  // Auth
  login: (data) => client.post('/auth/login', data),
  register: (data) => client.post('/auth/register', data),
  
  // Users
  getMe: () => client.get('/users/me'),
  updateMe: (data) => client.put('/users/me', data),
  listFarmers: (params) => client.get('/users/farmers', { params }),
  getFarmer: (id) => client.get(`/users/farmers/${id}`),
  
  // Products
  listProducts: (params) => client.get('/products', { params }),
  getProduct: (id) => client.get(`/products/${id}`),
  getMyProducts: () => client.get('/products/my-products'),
  createProduct: (data) => client.post('/products', data),
  updateProduct: (id, data) => client.put(`/products/${id}`, data),
  deleteProduct: (id) => client.delete(`/products/${id}`),
  getCategories: () => client.get('/products/categories'),
  
  // Cart
  getCart: () => client.get('/cart'),
  addToCart: (data) => client.post('/cart', data),
  updateCartItem: (id, data) => client.put(`/cart/${id}`, data),
  removeFromCart: (id) => client.delete(`/cart/${id}`),
  clearCart: () => client.delete('/cart'),
  
  // Orders
  listOrders: (params) => client.get('/orders', { params }),
  getOrder: (id) => client.get(`/orders/${id}`),
  createOrder: (data) => client.post('/orders', data),
  updateOrderStatus: (id, status) => client.put(`/orders/${id}/status`, { status }),
  
  // Payments
  createPaymentIntent: (orderId) => client.post('/payments/create-intent', null, { params: { order_id: orderId } }),
  
  // Favorites
  getFavorites: () => client.get('/users/favorites'),
  addFavorite: (farmerId) => client.post('/users/favorites', { farmer_id: farmerId }),
  removeFavorite: (farmerId) => client.delete(`/users/favorites/${farmerId}`),
  
  // Health
  checkHealth: () => client.get('/health'),
}

export default api

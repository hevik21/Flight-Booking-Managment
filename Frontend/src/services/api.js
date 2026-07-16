import axios from 'axios'

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
})

// ==================== REQUEST INTERCEPTOR ====================
api.interceptors.request.use(
  (config) => {
    // Add auth token to every request
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// ==================== RESPONSE INTERCEPTOR ====================
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    // Handle common errors
    if (error.response) {
      // Server responded with error status
      switch (error.response.status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('token')
          delete api.defaults.headers.common['Authorization']
          window.location.href = '/login'
          break
        case 403:
          console.error('Forbidden: You do not have permission')
          break
        case 404:
          console.error('Resource not found')
          break
        case 500:
          console.error('Server error')
          break
        default:
          console.error('API Error:', error.response.data?.message || 'Unknown error')
      }
    } else if (error.request) {
      // Request made but no response received
      console.error('Network error: No response received')
    } else {
      // Something happened in setting up the request
      console.error('Error:', error.message)
    }
    return Promise.reject(error)
  }
)

// ==================== AUTH API ====================
export const authAPI = {
  // Register new user
  register: (userData) => api.post('/auth/register', userData),
  
  // Login user
  login: (credentials) => api.post('/auth/login', credentials),
  
  // Get current user
  getMe: () => api.get('/auth/me'),
}

// ==================== FLIGHT API ====================
export const flightAPI = {
  // Get all flights (with optional filters)
  getAll: (params = {}) => api.get('/flights', { params }),
  
  // Get single flight
  getById: (id) => api.get(`/flights/${id}`),
  
  // Create new flight (Admin/Manager only)
  create: (flightData) => api.post('/flights', flightData),
  
  // Update flight (Admin/Manager only)
  update: (id, flightData) => api.put(`/flights/${id}`, flightData),
  
  // Delete flight (Admin only)
  delete: (id) => api.delete(`/flights/${id}`),
  
  // Get flight statistics
  getStats: () => api.get('/flights/stats/overview'),
}

// ==================== BOOKING API ====================
export const bookingAPI = {
  // Get all bookings
  getAll: () => api.get('/bookings'),
  
  // Get single booking
  getById: (id) => api.get(`/bookings/${id}`),
  
  // Create new booking
  create: (bookingData) => api.post('/bookings', bookingData),
  
  // Update booking status (approve/reject) - Manager/Admin only
  updateStatus: (id, status) => api.put(`/bookings/${id}/status`, { approvalStatus: status }),
  
  // Cancel booking
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
  
  // Get booking statistics
  getStats: () => api.get('/bookings/stats/overview'),
}

// ==================== USER API ====================
export const userAPI = {
  // Get all users (Admin/Manager only)
  getAll: () => api.get('/users'),
  
  // Get single user
  getById: (id) => api.get(`/users/${id}`),
  
  // Update user (Admin only)
  update: (id, userData) => api.put(`/users/${id}`, userData),
  
  // Delete user (Admin only)
  delete: (id) => api.delete(`/users/${id}`),
  
  // Get user statistics
  getStats: () => api.get('/users/stats/overview'),
}

// ==================== HEALTH CHECK ====================
export const healthAPI = {
  check: () => api.get('/health'),
}

// Default export for direct use
export default api
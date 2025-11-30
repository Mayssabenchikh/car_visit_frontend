import axios from 'axios'

const API_BASE_URL = 'http://localhost:8080/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests (except for public endpoints)
api.interceptors.request.use(
  (config) => {
    // Don't send token for public endpoints
    // Only POST /contacts and POST /chat are public
    const isPublicEndpoint = config.url?.startsWith('/auth/signup') || 
                             config.url?.startsWith('/auth/login') ||
                             (config.url?.startsWith('/contacts') && config.method?.toLowerCase() === 'post') ||
                             (config.url?.startsWith('/chat') && config.method?.toLowerCase() === 'post')
    
    if (isPublicEndpoint) {
      // Explicitly remove Authorization header for public endpoints
      delete config.headers.Authorization
    } else {
      const token = localStorage.getItem('token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api


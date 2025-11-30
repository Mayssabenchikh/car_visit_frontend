import api from './api'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:8080/api'

// Create a separate axios instance for public endpoints (no token)
const publicApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Explicitly don't send credentials
  withCredentials: false,
})

// Ensure no Authorization header is ever added and clean up headers
publicApi.interceptors.request.use(
  (config) => {
    // Explicitly remove any Authorization header
    delete config.headers.Authorization
    delete config.headers.authorization
    // Only keep essential headers
    config.headers = {
      'Content-Type': 'application/json',
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

export const contactService = {
  create: async (data) => {
    // Use publicApi for contact form (no authentication required)
    // Log to verify no token is being sent
    console.log('Sending contact request without authentication')
    const response = await publicApi.post('/contacts', data)
    return response.data
  },
  
  getAll: async () => {
    const response = await api.get('/contacts')
    return response.data
  },
  
  getById: async (id) => {
    const response = await api.get(`/contacts/${id}`)
    return response.data
  },
  
  delete: async (id) => {
    await api.delete(`/contacts/${id}`)
  },
}


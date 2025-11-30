import api from './api'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:8080/api'

// Create a separate axios instance for public endpoints (no token)
const publicApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false,
})

// Ensure no Authorization header is ever added
publicApi.interceptors.request.use(
  (config) => {
    delete config.headers.Authorization
    delete config.headers.authorization
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

export const faqService = {
  // Get active FAQs (public endpoint)
  getActive: async () => {
    const response = await publicApi.get('/faqs/active')
    return response.data
  },

  // Get all FAQs (admin only)
  getAll: async () => {
    const response = await api.get('/faqs')
    return response.data
  },

  // Get FAQ by ID (admin only)
  getById: async (id) => {
    const response = await api.get(`/faqs/${id}`)
    return response.data
  },

  // Create FAQ (admin only)
  create: async (data) => {
    const response = await api.post('/faqs', data)
    return response.data
  },

  // Update FAQ (admin only)
  update: async (id, data) => {
    const response = await api.put(`/faqs/${id}`, data)
    return response.data
  },

  // Delete FAQ (admin only)
  delete: async (id) => {
    await api.delete(`/faqs/${id}`)
  },
}


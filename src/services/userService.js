import api from './api'

export const userService = {
  getAll: async () => {
    try {
    const response = await api.get('/users')
      // Response should be an array of UserDTO
      return Array.isArray(response.data) ? response.data : []
    } catch (error) {
      console.error('Error fetching users:', error)
      throw error
    }
  },
  
  getById: async (id) => {
    const response = await api.get(`/users/${id}`)
    return response.data
  },
  
  create: async (data) => {
    const response = await api.post('/users', data)
    return response.data
  },
  
  update: async (id, data) => {
    const response = await api.put(`/users/${id}`, data)
    return response.data
  },
  
  delete: async (id) => {
    await api.delete(`/users/${id}`)
  },
  
  getCurrent: async () => {
    const response = await api.get('/users/me')
    return response.data
  },
}


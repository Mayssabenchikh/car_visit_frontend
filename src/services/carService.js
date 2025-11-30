import api from './api'

export const carService = {
  getAll: async () => {
    const response = await api.get('/cars')
    return response.data
  },
  
  getById: async (id) => {
    const response = await api.get(`/cars/${id}`)
    return response.data
  },
  
  create: async (data) => {
    const response = await api.post('/cars', data)
    return response.data
  },
  
  update: async (id, data) => {
    const response = await api.put(`/cars/${id}`, data)
    return response.data
  },
  
  delete: async (id) => {
    await api.delete(`/cars/${id}`)
  },
}


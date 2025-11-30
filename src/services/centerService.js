import api from './api'

export const centerService = {
  getAll: async () => {
    const response = await api.get('/centers')
    return response.data
  },
  
  getById: async (id) => {
    const response = await api.get(`/centers/${id}`)
    return response.data
  },
  
  create: async (data) => {
    const response = await api.post('/centers', data)
    return response.data
  },
  
  update: async (id, data) => {
    const response = await api.put(`/centers/${id}`, data)
    return response.data
  },
  
  delete: async (id) => {
    await api.delete(`/centers/${id}`)
  },
  
  getMyCenter: async () => {
    const response = await api.get('/centers/my-center')
    return response.data
  },
  
  updateMyCenter: async (data) => {
    const response = await api.put('/centers/my-center', data)
    return response.data
  },
}


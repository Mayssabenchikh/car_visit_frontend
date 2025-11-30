import api from './api'

export const appointmentService = {
  getAll: async () => {
    const response = await api.get('/appointments')
    return response.data
  },
  
  create: async (data) => {
    const response = await api.post('/appointments', data)
    return response.data
  },
  
  createAsAdmin: async (data) => {
    const response = await api.post('/appointments/admin', data)
    return response.data
  },
  
  updateStatus: async (id, status) => {
    const response = await api.put(`/appointments/${id}/status`, { status })
    return response.data
  },
  
  delete: async (id) => {
    await api.delete(`/appointments/${id}`)
  },
}


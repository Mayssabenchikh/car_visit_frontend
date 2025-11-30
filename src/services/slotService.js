import api from './api'

export const slotService = {
  getByCenter: async (centerId) => {
    const response = await api.get(`/centers/${centerId}/slots`)
    return response.data
  },
  
  create: async (centerId, date) => {
    const response = await api.post(`/centers/${centerId}/slots`, { date })
    return response.data
  },
  
  delete: async (centerId, id) => {
    await api.delete(`/centers/${centerId}/slots/${id}`)
  },
}


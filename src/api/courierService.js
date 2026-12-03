
import api from './axios'

export const getCouriers = async () => {
  const response = await api.get('/couriers')
  return response.data
}

export const createCourier = async (data) => {
  const response = await api.post('/couriers', data)
  return response.data
}

export const updateCourier = async (id, data) => {
  const response = await api.put(`/couriers/${id}`, data)
  return response.data
}

export const deleteCourier = async (id) => {
  const response = await api.delete(`/couriers/${id}`)
  return response.data
}

import apiClient from './client'

export const fetchOrders = (params = {}) =>
  apiClient.get('/orders/', { params }).then((res) => res.data)

export const createOrder = (payload) =>
  apiClient.post('/orders/', payload).then((res) => res.data)

export const completeOrder = (id) =>
  apiClient.post(`/orders/${id}/complete/`).then((res) => res.data)

export const cancelOrder = (id) =>
  apiClient.post(`/orders/${id}/cancel/`).then((res) => res.data)

export const fetchAnalytics = (params = {}) =>
  apiClient.get('/orders/analytics/', { params }).then((res) => res.data)

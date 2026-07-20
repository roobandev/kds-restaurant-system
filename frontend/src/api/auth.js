import apiClient from './client'

export const login = (username, password) =>
  apiClient.post('/auth/login/', { username, password }).then((res) => res.data)

export const logout = () => apiClient.post('/auth/logout/')

export const fetchMe = () => apiClient.get('/auth/me/').then((res) => res.data)

export const fetchCaptains = () => apiClient.get('/auth/captains/').then((res) => res.data)

// Admin: full staff management (captains + kitchen staff)
export const fetchUsers = (params = {}) =>
  apiClient.get('/auth/users/', { params }).then((res) => res.data)

export const createUser = (payload) =>
  apiClient.post('/auth/users/', payload).then((res) => res.data)

export const updateUser = (id, payload) =>
  apiClient.patch(`/auth/users/${id}/`, payload).then((res) => res.data)

export const deleteUser = (id) => apiClient.delete(`/auth/users/${id}/`)

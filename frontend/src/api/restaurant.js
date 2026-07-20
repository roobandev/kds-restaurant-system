import apiClient from './client'

// ---- Tables ----
export const fetchTables = (params = {}) =>
  apiClient.get('/tables/', { params }).then((res) => res.data)
export const createTable = (payload) => apiClient.post('/tables/', payload).then((res) => res.data)
export const updateTable = (id, payload) => apiClient.patch(`/tables/${id}/`, payload).then((res) => res.data)
export const deleteTable = (id) => apiClient.delete(`/tables/${id}/`)

// ---- Categories ----
export const fetchCategories = (params = {}) =>
  apiClient.get('/categories/', { params }).then((res) => res.data)
export const createCategory = (payload) => apiClient.post('/categories/', payload).then((res) => res.data)
export const updateCategory = (id, payload) => apiClient.patch(`/categories/${id}/`, payload).then((res) => res.data)
export const deleteCategory = (id) => apiClient.delete(`/categories/${id}/`)

// ---- Menu Items ----
export const fetchMenuItems = (params = {}) =>
  apiClient.get('/menu-items/', { params }).then((res) => res.data)

export const createMenuItem = (payload) => {
  const formData = toFormData(payload)
  return apiClient.post('/menu-items/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((res) => res.data)
}

export const updateMenuItem = (id, payload) => {
  const formData = toFormData(payload)
  return apiClient.patch(`/menu-items/${id}/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((res) => res.data)
}

export const deleteMenuItem = (id) => apiClient.delete(`/menu-items/${id}/`)

// Helper: build multipart form data, skipping the image field when it's not
// a new File (e.g. when just toggling availability).
function toFormData(payload) {
  const formData = new FormData()
  Object.entries(payload).forEach(([key, value]) => {
    if (key === 'image') {
      if (value instanceof File) formData.append('image', value)
      return
    }
    if (value !== undefined && value !== null) {
      formData.append(key, value)
    }
  })
  return formData
}

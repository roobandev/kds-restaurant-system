import axios from 'axios'

export const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "https://kds-backend-y15d.onrender.com/api";

export const WS_BASE_URL =
    import.meta.env.VITE_WS_BASE_URL ||
    "wss://kds-backend-y15d.onrender.com";

const apiClient = axios.create({
    baseURL: API_BASE_URL,
})

// Attach the auth token (if present) to every outgoing request.
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('kds_token')
    if (token) {
        config.headers.Authorization = `Token ${token}`
    }
    return config
})

// Globally handle expired/invalid sessions.
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('kds_token')
            localStorage.removeItem('kds_user')
            if (!window.location.pathname.startsWith('/login')) {
                window.location.href = '/login'
            }
        }
        return Promise.reject(error)
    }
)

export default apiClient
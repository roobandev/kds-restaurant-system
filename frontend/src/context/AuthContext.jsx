import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import * as authApi from '../api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('kds_user')
    return stored ? JSON.parse(stored) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem('kds_token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Revalidate the session on first load in case the stored user is stale.
    if (token) {
      authApi
        .fetchMe()
        .then((freshUser) => {
          setUser(freshUser)
          localStorage.setItem('kds_user', JSON.stringify(freshUser))
        })
        .catch(() => {
          setUser(null)
          setToken(null)
          localStorage.removeItem('kds_token')
          localStorage.removeItem('kds_user')
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const login = useCallback(async (username, password) => {
    const data = await authApi.login(username, password)
    setUser(data.user)
    setToken(data.token)
    localStorage.setItem('kds_token', data.token)
    localStorage.setItem('kds_user', JSON.stringify(data.user))
    return data.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch (e) {
      // Ignore network errors on logout - clear local session regardless.
    }
    setUser(null)
    setToken(null)
    localStorage.removeItem('kds_token')
    localStorage.removeItem('kds_user')
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

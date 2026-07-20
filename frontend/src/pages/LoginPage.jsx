import { useState } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './LoginPage.css'

export default function LoginPage() {
  const { login, user, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) {
    const from = location.state?.from?.pathname
    return <Navigate to={from || defaultRouteForRole(user.role)} replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const loggedInUser = await login(username, password)
      navigate(defaultRouteForRole(loggedInUser.role), { replace: true })
    } catch (err) {
      setError(err.response?.data?.non_field_errors?.[0] || 'Invalid username or password.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-visual">
        <div className="login-visual-content">
          <span className="login-logo">🔥</span>
          <h1>Kitchen Display System</h1>
          <p>Real-time order flow from the floor to the kitchen — instantly, every time.</p>
        </div>
      </div>

      <div className="login-form-wrap">
        <form className="login-form card card-pad animate-in" onSubmit={handleSubmit}>
          <h2>Welcome back</h2>
          <p className="login-sub">Sign in to continue</p>

          {error && <div className="login-error">{error}</div>}

          <div className="field">
            <label>Username</label>
            <input
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. captain1"
              autoFocus
              required
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? <span className="spinner" /> : 'Sign In'}
          </button>

          <div className="login-demo-hint">
            <strong>Demo accounts</strong> (after running <code>seed_demo</code>):<br />
            admin / admin123 · captain1 / captain123 · kitchen1 / kitchen123
          </div>
        </form>
      </div>
    </div>
  )
}

function defaultRouteForRole(role) {
  if (role === 'ADMIN') return '/admin'
  if (role === 'KITCHEN') return '/kitchen'
  return '/order'
}

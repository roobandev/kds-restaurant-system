import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ROLE_LABELS } from '../utils/constants'
import './Navbar.css'

export default function Navbar({ title, connected }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="navbar-left">
        <Link to="/" className="navbar-brand">
          <span className="navbar-logo">🔥</span>
          <span>KDS</span>
        </Link>
        {title && <span className="navbar-title">{title}</span>}
      </div>

      <div className="navbar-right">
        {typeof connected === 'boolean' && (
          <span className={`live-indicator ${connected ? 'live-on' : 'live-off'}`}>
            <span className="dot" />
            {connected ? 'Live' : 'Reconnecting…'}
          </span>
        )}
        {user?.role === 'ADMIN' && (
          <Link to="/admin" className="btn btn-ghost btn-sm">Admin Dashboard</Link>
        )}
        {(user?.role === 'CAPTAIN' || user?.role === 'ADMIN') && (
          <Link to="/order" className="btn btn-ghost btn-sm">New Order</Link>
        )}
        {(user?.role === 'KITCHEN' || user?.role === 'ADMIN') && (
          <Link to="/kitchen" className="btn btn-ghost btn-sm">Kitchen Display</Link>
        )}
        <div className="navbar-user">
          <div className="avatar">{(user?.first_name || user?.username || '?')[0]?.toUpperCase()}</div>
          <div className="navbar-user-info">
            <span className="navbar-user-name">{user?.full_name || user?.username}</span>
            <span className="navbar-user-role">{ROLE_LABELS[user?.role] || user?.role}</span>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
      </div>
    </header>
  )
}

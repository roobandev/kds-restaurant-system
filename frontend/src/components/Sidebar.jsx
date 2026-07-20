import { NavLink } from 'react-router-dom'
import './Sidebar.css'

const links = [
  { to: '/admin', label: 'Overview', icon: '📊', end: true },
  { to: '/admin/tables', label: 'Tables', icon: '🍽️' },
  { to: '/admin/categories', label: 'Categories', icon: '🗂️' },
  { to: '/admin/menu-items', label: 'Menu Items', icon: '🍜' },
  { to: '/admin/captains', label: 'Staff / Captains', icon: '🧑‍🍳' },
  { to: '/admin/orders', label: 'Order History', icon: '📜' },
  { to: '/admin/analytics', label: 'Analytics', icon: '📈' },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="navbar-logo">🔥</span>
        <span>KDS Admin</span>
      </div>
      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <span className="sidebar-icon">{link.icon}</span>
            <span className="sidebar-label">{link.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <NavLink to="/kitchen" className="sidebar-link">
          <span className="sidebar-icon">📺</span> <span className="sidebar-label">Kitchen Display</span>
        </NavLink>
        <NavLink to="/order" className="sidebar-link">
          <span className="sidebar-icon">🧾</span> <span className="sidebar-label">New Order</span>
        </NavLink>
      </div>
    </aside>
  )
}

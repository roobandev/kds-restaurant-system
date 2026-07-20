import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchAnalytics } from '../../api/orders'
import { fetchTables, fetchMenuItems } from '../../api/restaurant'
import { fetchUsers } from '../../api/auth'

export default function DashboardHome() {
  const [analytics, setAnalytics] = useState(null)
  const [counts, setCounts] = useState({ tables: 0, menuItems: 0, captains: 0, kitchen: 0 })

  useEffect(() => {
    fetchAnalytics().then(setAnalytics)
    Promise.all([
      fetchTables(),
      fetchMenuItems(),
      fetchUsers({ role: 'CAPTAIN' }),
      fetchUsers({ role: 'KITCHEN' }),
    ]).then(([tables, items, captains, kitchen]) => {
      setCounts({
        tables: tables.count ?? (tables.results || tables).length,
        menuItems: items.count ?? (items.results || items).length,
        captains: captains.count ?? (captains.results || captains).length,
        kitchen: kitchen.count ?? (kitchen.results || kitchen).length,
      })
    })
  }, [])

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h2>Dashboard Overview</h2>
          <p>A quick snapshot of your restaurant's live operations.</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card accent-info">
          <div className="stat-label">Running Orders</div>
          <div className="stat-value">{analytics?.running ?? '—'}</div>
        </div>
        <div className="stat-card accent-success">
          <div className="stat-label">Completed Today</div>
          <div className="stat-value">{analytics?.completed ?? '—'}</div>
        </div>
        <div className="stat-card accent-warning">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">{analytics ? `₹${Number(analytics.total_revenue).toFixed(0)}` : '—'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Tables</div>
          <div className="stat-value">{counts.tables}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Menu Items</div>
          <div className="stat-value">{counts.menuItems}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Staff Members</div>
          <div className="stat-value">{counts.captains + counts.kitchen}</div>
        </div>
      </div>

      <div className="panel">
        <h4>Quick Actions</h4>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="btn btn-primary" to="/order">🧾 Create Order</Link>
          <Link className="btn btn-ghost" to="/kitchen">📺 Kitchen Display</Link>
          <Link className="btn btn-ghost" to="/admin/menu-items">🍜 Manage Menu</Link>
          <Link className="btn btn-ghost" to="/admin/analytics">📈 Full Analytics</Link>
        </div>
      </div>
    </div>
  )
}

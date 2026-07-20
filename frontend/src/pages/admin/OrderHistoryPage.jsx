import { useEffect, useState } from 'react'
import { fetchOrders } from '../../api/orders'
import { STATUS_LABELS, SOURCE_BADGE_CLASS } from '../../utils/constants'

const STATUS_BADGE = {
  RUNNING: 'badge-info',
  COMPLETED: 'badge-success',
  CANCELLED: 'badge-danger',
}

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({ search: '', status: '', source: '', date_from: '', date_to: '' })

  const load = () => {
    setLoading(true)
    const params = { page, page_size: 25 }
    Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v })
    fetchOrders(params)
      .then((data) => {
        setOrders(data.results || data)
        setCount(data.count ?? (data.results || data).length)
      })
      .finally(() => setLoading(false))
  }

  useEffect(load, [page, filters])

  const updateFilter = (key, value) => {
    setPage(1)
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const totalPages = Math.max(1, Math.ceil(count / 25))

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h2>Order History</h2>
          <p>Search and filter all past and current orders.</p>
        </div>
      </div>

      <div className="admin-toolbar">
        <input
          className="input" placeholder="Search by captain or table…"
          value={filters.search} onChange={(e) => updateFilter('search', e.target.value)}
        />
        <select className="select" value={filters.status} onChange={(e) => updateFilter('status', e.target.value)}>
          <option value="">All Statuses</option>
          <option value="RUNNING">Running</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <select className="select" value={filters.source} onChange={(e) => updateFilter('source', e.target.value)}>
          <option value="">All Sources</option>
          <option value="DINE_IN">Dine In</option>
          <option value="PARCEL">Parcel</option>
          <option value="SWIGGY">Swiggy</option>
          <option value="ZOMATO">Zomato</option>
        </select>
        <input className="input" type="date" value={filters.date_from} onChange={(e) => updateFilter('date_from', e.target.value)} />
        <input className="input" type="date" value={filters.date_to} onChange={(e) => updateFilter('date_to', e.target.value)} />
      </div>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Table</th>
              <th>Captain</th>
              <th>Source</th>
              <th>Items</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7}><div className="empty-state"><span className="spinner" /></div></td></tr>
            ) : orders.length === 0 ? (
              <tr><td colSpan={7}><div className="empty-state"><span className="emoji">📜</span><p>No orders found.</p></div></td></tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.order_number}</strong></td>
                  <td>{o.table ? `Table ${o.table.number}` : '—'}</td>
                  <td>{o.captain_name}</td>
                  <td><span className={`badge ${SOURCE_BADGE_CLASS[o.source] || 'badge-neutral'}`}>{o.source_display}</span></td>
                  <td>{o.total_items}</td>
                  <td><span className={`badge ${STATUS_BADGE[o.status]}`}>{STATUS_LABELS[o.status]}</span></td>
                  <td>{new Date(o.created_at).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 16 }}>
          <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--text-muted)' }}>Page {page} of {totalPages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}
    </div>
  )
}

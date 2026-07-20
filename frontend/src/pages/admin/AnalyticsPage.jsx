import { useEffect, useState } from 'react'
import { fetchAnalytics } from '../../api/orders'

const SOURCE_LABELS = { DINE_IN: 'Dine In', PARCEL: 'Parcel', SWIGGY: 'Swiggy', ZOMATO: 'Zomato' }

export default function AnalyticsPage() {
  const [data, setData] = useState(null)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    const params = {}
    if (dateFrom) params.date_from = dateFrom
    if (dateTo) params.date_to = dateTo
    fetchAnalytics(params).then(setData).finally(() => setLoading(false))
  }

  useEffect(load, [dateFrom, dateTo])

  if (loading && !data) {
    return <div className="empty-state"><span className="spinner" /></div>
  }

  const maxSourceCount = Math.max(1, ...Object.values(data?.by_source || {}))

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h2>Analytics</h2>
          <p>Order volume, revenue, and kitchen performance at a glance.</p>
        </div>
      </div>

      <div className="admin-toolbar">
        <input className="input" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        <input className="input" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        {(dateFrom || dateTo) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { setDateFrom(''); setDateTo('') }}>Clear</button>
        )}
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{data.total_orders}</div>
        </div>
        <div className="stat-card accent-info">
          <div className="stat-label">Running</div>
          <div className="stat-value">{data.running}</div>
        </div>
        <div className="stat-card accent-success">
          <div className="stat-label">Completed</div>
          <div className="stat-value">{data.completed}</div>
        </div>
        <div className="stat-card accent-danger">
          <div className="stat-label">Cancelled</div>
          <div className="stat-value">{data.cancelled}</div>
        </div>
        <div className="stat-card accent-warning">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">₹{Number(data.total_revenue).toFixed(0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg. Completion Time</div>
          <div className="stat-value">
            {data.avg_completion_seconds ? `${Math.round(data.avg_completion_seconds / 60)}m` : '—'}
          </div>
        </div>
      </div>

      <div className="two-col-grid">
        <div className="panel">
          <h4>Top Selling Items</h4>
          {data.top_items.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No data yet.</p>
          ) : (
            data.top_items.map((item, idx) => (
              <div className="bar-row" key={item.item_name}>
                <span className="bar-label">#{idx + 1} {item.item_name}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(item.total_qty / data.top_items[0].total_qty) * 100}%` }} />
                </div>
                <span className="bar-value">{item.total_qty}</span>
              </div>
            ))
          )}
        </div>

        <div className="panel">
          <h4>Orders by Source</h4>
          {Object.keys(data.by_source).length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No data yet.</p>
          ) : (
            Object.entries(data.by_source).map(([source, count]) => (
              <div className="bar-row" key={source}>
                <span className="bar-label">{SOURCE_LABELS[source] || source}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(count / maxSourceCount) * 100}%` }} />
                </div>
                <span className="bar-value">{count}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

import { useCallback, useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import OrderCard from '../components/OrderCard'
import useKitchenSocket from '../hooks/useWebSocket'
import { fetchOrders, completeOrder, cancelOrder } from '../api/orders'
import './KitchenDisplayPage.css'

const COLUMNS = [
  { key: 'RUNNING', title: 'Running Orders', icon: '🔥' },
  { key: 'COMPLETED', title: 'Completed Orders', icon: '✅' },
  { key: 'CANCELLED', title: 'Cancelled Orders', icon: '🚫' },
]

export default function KitchenDisplayPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const loadOrders = useCallback(() => {
    // Pull today's orders across all statuses so the three columns are populated
    // on first load; live updates then keep them in sync without refreshing.
    fetchOrders({ page_size: 200 })
      .then((data) => setOrders(data.results || data))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  const handleSocketMessage = useCallback((data) => {
    if (data.event === 'order_created' || data.event === 'order_updated') {
      setOrders((prev) => {
        const exists = prev.some((o) => o.id === data.order.id)
        if (exists) {
          return prev.map((o) => (o.id === data.order.id ? data.order : o))
        }
        return [data.order, ...prev]
      })
    }
  }, [])

  const { connected } = useKitchenSocket(handleSocketMessage)

  const handleComplete = async (id) => {
    const updated = await completeOrder(id)
    setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)))
  }

  const handleCancel = async (id) => {
    const updated = await cancelOrder(id)
    setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)))
  }

  const grouped = COLUMNS.reduce((acc, col) => {
    acc[col.key] = orders
      .filter((o) => o.status === col.key)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    return acc
  }, {})

  return (
    <div className="app-shell">
      <Navbar title="Kitchen Display" connected={connected} />

      {loading ? (
        <div className="empty-state"><span className="spinner" /></div>
      ) : (
        <div className="kds-board">
          {COLUMNS.map((col) => (
            <div key={col.key} className="kds-column">
              <div className="kds-column-header">
                <h3>{col.icon} {col.title}</h3>
                <span className="badge badge-neutral">{grouped[col.key].length}</span>
              </div>
              <div className="kds-column-body">
                {grouped[col.key].length === 0 ? (
                  <div className="empty-state">
                    <span className="emoji">🍽️</span>
                    <p>No {col.title.toLowerCase()}</p>
                  </div>
                ) : (
                  grouped[col.key].map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onComplete={handleComplete}
                      onCancel={handleCancel}
                    />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

import { useState } from 'react'
import useElapsedTime from '../hooks/useTimer'
import { SOURCE_BADGE_CLASS, TIMER_WARNING_MINUTES, TIMER_CRITICAL_MINUTES } from '../utils/constants'
import './OrderCard.css'

export default function OrderCard({ order, onComplete, onCancel }) {
  const [busy, setBusy] = useState(false)
  const isRunning = order.status === 'RUNNING'
  const { label: elapsed, minutes } = useElapsedTime(order.created_at, isRunning)

  const timerClass =
    minutes >= TIMER_CRITICAL_MINUTES ? 'timer-critical' :
    minutes >= TIMER_WARNING_MINUTES ? 'timer-warning' : 'timer-normal'

  const handleAction = async (action) => {
    setBusy(true)
    try {
      await action(order.id)
    } finally {
      setBusy(false)
    }
  }

  const createdTime = new Date(order.created_at).toLocaleTimeString([], {
    hour: '2-digit', minute: '2-digit',
  })

  return (
    <div className={`order-card animate-in status-${order.status.toLowerCase()}`}>
      <div className="order-card-header">
        <div>
          <div className="order-number">{order.order_number}</div>
          <div className="order-table">
            {order.table ? `Table ${order.table.number}` : 'No Table'}
          </div>
        </div>
        <div className="order-header-right">
          <span className={`badge ${SOURCE_BADGE_CLASS[order.source] || 'badge-neutral'}`}>
            {order.source_display}
          </span>
          {isRunning && (
            <div className={`order-timer ${timerClass}`}>
              <span className="timer-dot" />
              {elapsed}
            </div>
          )}
        </div>
      </div>

      <div className="order-meta">
        <span>👤 {order.captain_name}</span>
        <span>🕒 {createdTime}</span>
        <span>🍽️ {order.total_items} item{order.total_items !== 1 ? 's' : ''}</span>
      </div>

      <ul className="order-items">
        {order.items.map((item) => (
          <li key={item.id}>
            <span className="item-qty">{item.quantity}×</span>
            <span className="item-name">{item.item_name}</span>
            {item.notes && <span className="item-notes">“{item.notes}”</span>}
          </li>
        ))}
      </ul>

      {order.notes && (
        <div className="order-notes">
          <strong>Note:</strong> {order.notes}
        </div>
      )}

      {isRunning && (
        <div className="order-actions">
          <button
            className="btn btn-success btn-block"
            disabled={busy}
            onClick={() => handleAction(onComplete)}
          >
            {busy ? <span className="spinner" /> : '✓ Complete'}
          </button>
          <button
            className="btn btn-danger btn-block"
            disabled={busy}
            onClick={() => handleAction(onCancel)}
          >
            {busy ? <span className="spinner" /> : '✕ Cancel'}
          </button>
        </div>
      )}

      {!isRunning && (
        <div className="order-resolved-at">
          {order.status === 'COMPLETED'
            ? `Completed at ${new Date(order.completed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
            : `Cancelled at ${new Date(order.cancelled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
        </div>
      )}
    </div>
  )
}

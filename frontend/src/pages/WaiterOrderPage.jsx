import { useEffect, useMemo, useState } from 'react'
import Navbar from '../components/Navbar'
import { fetchTables } from '../api/restaurant'
import { fetchMenuItems, fetchCategories } from '../api/restaurant'
import { fetchCaptains } from '../api/auth'
import { createOrder } from '../api/orders'
import { useAuth } from '../context/AuthContext'
import { ORDER_SOURCES } from '../utils/constants'
import './WaiterOrderPage.css'

export default function WaiterOrderPage() {
  const { user } = useAuth()
  const [tables, setTables] = useState([])
  const [categories, setCategories] = useState([])
  const [menuItems, setMenuItems] = useState([])
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [captains, setCaptains] = useState([])

  const [tableId, setTableId] = useState('')
  const [captainName, setCaptainName] = useState(user?.full_name || user?.username || '')
  const [source, setSource] = useState('DINE_IN')
  const [notes, setNotes] = useState('')
  const [cart, setCart] = useState({}) // { menuItemId: { item, quantity, notes } }

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    Promise.all([
      fetchTables({ is_active: true }),
      fetchCategories({ is_active: true }),
      fetchMenuItems({ is_available: true }),
      fetchCaptains(),
    ])
      .then(([tablesRes, categoriesRes, itemsRes, captainsRes]) => {
        setTables(tablesRes.results || tablesRes)
        setCategories(categoriesRes.results || categoriesRes)
        setMenuItems(itemsRes.results || itemsRes)
        setCaptains(captainsRes)
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3500)
      return () => clearTimeout(t)
    }
  }, [toast])

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === Number(activeCategory)
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [menuItems, activeCategory, searchTerm])

  const cartItems = Object.values(cart)
  const totalItems = cartItems.reduce((sum, c) => sum + c.quantity, 0)
  const totalAmount = cartItems.reduce((sum, c) => sum + c.quantity * Number(c.item.price), 0)

  const updateQuantity = (item, delta) => {
    setCart((prev) => {
      const existing = prev[item.id]
      const nextQty = (existing?.quantity || 0) + delta
      if (nextQty <= 0) {
        const { [item.id]: _, ...rest } = prev
        return rest
      }
      return { ...prev, [item.id]: { item, quantity: nextQty, notes: existing?.notes || '' } }
    })
  }

  const updateItemNotes = (itemId, text) => {
    setCart((prev) => ({
      ...prev,
      [itemId]: { ...prev[itemId], notes: text },
    }))
  }

  const handleSubmit = async () => {
    if (cartItems.length === 0) {
      setToast({ type: 'error', message: 'Add at least one item to the order.' })
      return
    }
    if (!captainName.trim()) {
      setToast({ type: 'error', message: 'Captain name is required.' })
      return
    }

    setSubmitting(true)
    try {
      await createOrder({
        table: tableId || null,
        captain_name: captainName.trim(),
        source,
        notes,
        items: cartItems.map((c) => ({
          menu_item: c.item.id,
          quantity: c.quantity,
          notes: c.notes,
        })),
      })
      setToast({ type: 'success', message: 'Order sent to the kitchen! 🎉' })
      setCart({})
      setNotes('')
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.detail || 'Failed to submit order.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="app-shell">
      <Navbar title="New Order" />

      <div className="waiter-layout">
        <main className="waiter-menu">
          <div className="waiter-toolbar">
            <input
              className="input"
              placeholder="Search menu items…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="category-tabs">
            <button
              className={`category-tab ${activeCategory === 'all' ? 'active' : ''}`}
              onClick={() => setActiveCategory('all')}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`category-tab ${activeCategory === String(cat.id) ? 'active' : ''}`}
                onClick={() => setActiveCategory(String(cat.id))}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="empty-state"><span className="spinner" /></div>
          ) : filteredItems.length === 0 ? (
            <div className="empty-state">
              <span className="emoji">🍽️</span>
              <p>No menu items found.</p>
            </div>
          ) : (
            <div className="menu-grid">
              {filteredItems.map((item) => {
                const inCart = cart[item.id]
                return (
                  <div key={item.id} className="menu-item-card animate-in">
                    <div className="menu-item-top">
                      <span className={`veg-dot ${item.is_veg ? 'veg' : 'nonveg'}`} title={item.is_veg ? 'Veg' : 'Non-Veg'} />
                      <span className="menu-item-name">{item.name}</span>
                    </div>
                    <div className="menu-item-price">₹{Number(item.price).toFixed(2)}</div>
                    {inCart ? (
                      <div className="qty-stepper">
                        <button onClick={() => updateQuantity(item, -1)}>−</button>
                        <span>{inCart.quantity}</span>
                        <button onClick={() => updateQuantity(item, 1)}>+</button>
                      </div>
                    ) : (
                      <button className="btn btn-primary btn-sm btn-block" onClick={() => updateQuantity(item, 1)}>
                        Add
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </main>

        <aside className="waiter-cart card">
          <div className="cart-header">
            <h3>Order Summary</h3>
            <span className="badge badge-info">{totalItems} items</span>
          </div>

          <div className="cart-body">
            <div className="field">
              <label>Table Number</label>
              <select className="select" value={tableId} onChange={(e) => setTableId(e.target.value)}>
                <option value="">— No table (parcel/delivery) —</option>
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>Table {t.number} (seats {t.capacity})</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Order Source</label>
              <select className="select" value={source} onChange={(e) => setSource(e.target.value)}>
                {ORDER_SOURCES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Captain Name</label>
              <input
                className="input"
                list="captain-options"
                value={captainName}
                onChange={(e) => setCaptainName(e.target.value)}
                placeholder="Captain taking this order"
              />
              <datalist id="captain-options">
                {captains.map((c) => (
                  <option key={c.id} value={c.full_name || c.username} />
                ))}
              </datalist>
            </div>

            <div className="field">
              <label>Special Notes (overall)</label>
              <textarea
                className="textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Extra spicy, birthday order, allergy alert…"
              />
            </div>

            <div className="cart-items">
              {cartItems.length === 0 ? (
                <p className="cart-empty">No items added yet.</p>
              ) : (
                cartItems.map(({ item, quantity, notes: itemNotes }) => (
                  <div key={item.id} className="cart-line">
                    <div className="cart-line-top">
                      <span>{quantity}× {item.name}</span>
                      <span>₹{(quantity * Number(item.price)).toFixed(2)}</span>
                    </div>
                    <input
                      className="input cart-line-notes"
                      placeholder="Item note (e.g. no onions)"
                      value={itemNotes}
                      onChange={(e) => updateItemNotes(item.id, e.target.value)}
                    />
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="cart-footer">
            <div className="cart-total">
              <span>Total</span>
              <strong>₹{totalAmount.toFixed(2)}</strong>
            </div>
            <button className="btn btn-primary btn-block" onClick={handleSubmit} disabled={submitting}>
              {submitting ? <span className="spinner" /> : 'Send to Kitchen'}
            </button>
          </div>
        </aside>
      </div>

      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </div>
  )
}

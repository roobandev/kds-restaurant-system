import { useEffect, useState } from 'react'
import Modal from '../../components/Modal'
import {
  fetchMenuItems, createMenuItem, updateMenuItem, deleteMenuItem, fetchCategories,
} from '../../api/restaurant'

const EMPTY_FORM = {
  name: '', category: '', description: '', price: '', is_veg: true, is_available: true, image: null,
}

export default function MenuItemsPage() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([fetchMenuItems({ search }), fetchCategories()])
      .then(([itemsRes, catRes]) => {
        setItems(itemsRes.results || itemsRes)
        setCategories(catRes.results || catRes)
      })
      .finally(() => setLoading(false))
  }

  useEffect(load, [search])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM, category: categories[0]?.id || '' })
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      name: item.name, category: item.category, description: item.description,
      price: item.price, is_veg: item.is_veg, is_available: item.is_available, image: null,
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) await updateMenuItem(editing.id, form)
      else await createMenuItem(form)
      setModalOpen(false)
      load()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return
    await deleteMenuItem(item.id)
    load()
  }

  const toggleAvailability = async (item) => {
    await updateMenuItem(item.id, { is_available: !item.is_available })
    load()
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h2>Menu Items</h2>
          <p>Manage dishes, pricing, availability, and photos.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Menu Item</button>
      </div>

      <div className="admin-toolbar">
        <input className="input" placeholder="Search menu items…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th></th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Type</th>
              <th>Availability</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7}><div className="empty-state"><span className="spinner" /></div></td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={7}><div className="empty-state"><span className="emoji">🍜</span><p>No menu items yet.</p></div></td></tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.image ? (
                      <img className="thumb" src={item.image} alt={item.name} />
                    ) : (
                      <div className="thumb" />
                    )}
                  </td>
                  <td><strong>{item.name}</strong></td>
                  <td>{item.category_name}</td>
                  <td>₹{Number(item.price).toFixed(2)}</td>
                  <td>
                    <span className={`badge ${item.is_veg ? 'badge-success' : 'badge-danger'}`}>
                      {item.is_veg ? 'Veg' : 'Non-Veg'}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`badge ${item.is_available ? 'badge-success' : 'badge-neutral'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() => toggleAvailability(item)}
                    >
                      {item.is_available ? 'Available' : 'Unavailable'}
                    </button>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(item)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Menu Item' : 'Add Menu Item'} onClose={() => setModalOpen(false)} width={560}>
          <form onSubmit={handleSave}>
            <div className="form-grid">
              <div className="field field-full">
                <label>Name</label>
                <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="field">
                <label>Category</label>
                <select className="select" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="">Select…</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Price (₹)</label>
                <input className="input" type="number" step="0.01" min="0" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="field field-full">
                <label>Description</label>
                <textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="field field-full">
                <label>Photo</label>
                <input className="input" type="file" accept="image/*" onChange={(e) => setForm({ ...form, image: e.target.files[0] })} />
              </div>
              <div className="field">
                <label>
                  <input type="checkbox" checked={form.is_veg} onChange={(e) => setForm({ ...form, is_veg: e.target.checked })} /> {' '}Vegetarian
                </label>
              </div>
              <div className="field">
                <label>
                  <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} /> {' '}Available
                </label>
              </div>
            </div>
            <button className="btn btn-primary btn-block" disabled={saving}>
              {saving ? <span className="spinner" /> : 'Save Menu Item'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import Modal from '../../components/Modal'
import { fetchCategories, createCategory, updateCategory, deleteCategory } from '../../api/restaurant'

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', display_order: 0, is_active: true })
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    fetchCategories().then((data) => setCategories(data.results || data)).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', description: '', display_order: categories.length, is_active: true })
    setModalOpen(true)
  }

  const openEdit = (cat) => {
    setEditing(cat)
    setForm({ name: cat.name, description: cat.description, display_order: cat.display_order, is_active: cat.is_active })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) await updateCategory(editing.id, form)
      else await createCategory(form)
      setModalOpen(false)
      load()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"? Menu items inside it must be removed first.`)) return
    try {
      await deleteCategory(cat.id)
      load()
    } catch (err) {
      alert('Could not delete: this category still has menu items linked to it.')
    }
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h2>Menu Categories</h2>
          <p>Group your menu items, e.g. Starters, Main Course, Beverages.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Category</button>
      </div>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Items</th>
              <th>Order</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5}><div className="empty-state"><span className="spinner" /></div></td></tr>
            ) : categories.length === 0 ? (
              <tr><td colSpan={5}><div className="empty-state"><span className="emoji">🗂️</span><p>No categories yet.</p></div></td></tr>
            ) : (
              categories.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong><br /><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{c.description}</span></td>
                  <td>{c.item_count ?? 0}</td>
                  <td>{c.display_order}</td>
                  <td>
                    <span className={`badge ${c.is_active ? 'badge-success' : 'badge-neutral'}`}>
                      {c.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Category' : 'Add Category'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSave}>
            <div className="field">
              <label>Name</label>
              <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="field">
              <label>Description</label>
              <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="field">
              <label>Display Order</label>
              <input className="input" type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: e.target.value })} />
            </div>
            <div className="field">
              <label>
                <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> {' '}Active
              </label>
            </div>
            <button className="btn btn-primary btn-block" disabled={saving}>
              {saving ? <span className="spinner" /> : 'Save Category'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import Modal from '../../components/Modal'
import { fetchTables, createTable, updateTable, deleteTable } from '../../api/restaurant'

export default function TablesPage() {
  const [tables, setTables] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ number: '', capacity: 4, is_active: true })
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    fetchTables().then((data) => setTables(data.results || data)).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const openCreate = () => {
    setEditing(null)
    setForm({ number: '', capacity: 4, is_active: true })
    setModalOpen(true)
  }

  const openEdit = (table) => {
    setEditing(table)
    setForm({ number: table.number, capacity: table.capacity, is_active: table.is_active })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await updateTable(editing.id, form)
      } else {
        await createTable(form)
      }
      setModalOpen(false)
      load()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (table) => {
    if (!window.confirm(`Delete Table ${table.number}? This cannot be undone.`)) return
    await deleteTable(table.id)
    load()
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h2>Tables</h2>
          <p>Manage the physical tables available for dine-in orders.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Table</button>
      </div>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Table No.</th>
              <th>Capacity</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4}><div className="empty-state"><span className="spinner" /></div></td></tr>
            ) : tables.length === 0 ? (
              <tr><td colSpan={4}><div className="empty-state"><span className="emoji">🍽️</span><p>No tables yet.</p></div></td></tr>
            ) : (
              tables.map((t) => (
                <tr key={t.id}>
                  <td><strong>Table {t.number}</strong></td>
                  <td>{t.capacity} seats</td>
                  <td>
                    <span className={`badge ${t.is_active ? 'badge-success' : 'badge-neutral'}`}>
                      {t.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(t)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Table' : 'Add Table'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSave}>
            <div className="field">
              <label>Table Number</label>
              <input
                className="input" required value={form.number}
                onChange={(e) => setForm({ ...form, number: e.target.value })}
                placeholder="e.g. T1, Patio-3"
              />
            </div>
            <div className="field">
              <label>Capacity</label>
              <input
                className="input" type="number" min={1} required value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              />
            </div>
            <div className="field">
              <label>
                <input
                  type="checkbox" checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                /> {' '}Active
              </label>
            </div>
            <button className="btn btn-primary btn-block" disabled={saving}>
              {saving ? <span className="spinner" /> : 'Save Table'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}

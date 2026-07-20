import { useEffect, useState } from 'react'
import Modal from '../../components/Modal'
import { fetchUsers, createUser, updateUser, deleteUser } from '../../api/auth'
import { ROLE_LABELS } from '../../utils/constants'

const EMPTY_FORM = {
  username: '', first_name: '', last_name: '', role: 'CAPTAIN', phone_number: '', password: '', is_active: true,
}

export default function CaptainsPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [roleFilter, setRoleFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    fetchUsers(roleFilter ? { role: roleFilter } : {})
      .then((data) => setUsers(data.results || data))
      .finally(() => setLoading(false))
  }

  useEffect(load, [roleFilter])

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEdit = (u) => {
    setEditing(u)
    setForm({
      username: u.username, first_name: u.first_name, last_name: u.last_name,
      role: u.role, phone_number: u.phone_number, password: '', is_active: u.is_active,
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form }
      if (editing && !payload.password) delete payload.password
      if (editing) await updateUser(editing.id, payload)
      else await createUser(payload)
      setModalOpen(false)
      load()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (u) => {
    if (!window.confirm(`Remove staff account "${u.username}"?`)) return
    await deleteUser(u.id)
    load()
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h2>Staff / Captains</h2>
          <p>Manage Admin, Captain, and Kitchen Staff accounts.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Staff</button>
      </div>

      <div className="admin-toolbar">
        <select className="select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="CAPTAIN">Captain / Waiter</option>
          <option value="KITCHEN">Kitchen Staff</option>
        </select>
      </div>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Username</th>
              <th>Role</th>
              <th>Phone</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6}><div className="empty-state"><span className="spinner" /></div></td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={6}><div className="empty-state"><span className="emoji">🧑‍🍳</span><p>No staff found.</p></div></td></tr>
            ) : (
              users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.full_name || '—'}</strong></td>
                  <td>{u.username}</td>
                  <td><span className="badge badge-info">{ROLE_LABELS[u.role]}</span></td>
                  <td>{u.phone_number || '—'}</td>
                  <td>
                    <span className={`badge ${u.is_active ? 'badge-success' : 'badge-neutral'}`}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(u)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Staff Member' : 'Add Staff Member'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSave}>
            <div className="form-grid">
              <div className="field">
                <label>First Name</label>
                <input className="input" required value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
              </div>
              <div className="field">
                <label>Last Name</label>
                <input className="input" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
              </div>
              <div className="field field-full">
                <label>Username</label>
                <input className="input" required disabled={!!editing} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
              </div>
              <div className="field">
                <label>Role</label>
                <select className="select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="ADMIN">Admin</option>
                  <option value="CAPTAIN">Captain / Waiter</option>
                  <option value="KITCHEN">Kitchen Staff</option>
                </select>
              </div>
              <div className="field">
                <label>Phone</label>
                <input className="input" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} />
              </div>
              <div className="field field-full">
                <label>{editing ? 'New Password (leave blank to keep current)' : 'Password'}</label>
                <input className="input" type="password" required={!editing} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <div className="field">
                <label>
                  <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> {' '}Active
                </label>
              </div>
            </div>
            <button className="btn btn-primary btn-block" disabled={saving}>
              {saving ? <span className="spinner" /> : 'Save Staff Member'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}

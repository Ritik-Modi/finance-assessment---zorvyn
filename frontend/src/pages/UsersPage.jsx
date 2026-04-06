import { useState, useEffect, useCallback } from 'react'
import { Shield, UserCheck, UserX, ChevronDown, RefreshCw } from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import { userApi } from '../api/services.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const ROLES = ['VIEWER', 'ANALYST', 'ADMIN']

function roleBadge(role) {
  const map = {
    ADMIN:   'badge-danger',
    ANALYST: 'badge-warning',
    VIEWER:  'badge-info',
  }
  return `badge ${map[role] || 'badge-info'}`
}

function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function UsersPage() {
  const { user: me } = useAuth()
  const toast = useToast()
  const [users, setUsers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState({}) // { [userId]: true }

  const loadUsers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await userApi.getAll()
      setUsers(res.data.data || [])
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadUsers() }, [loadUsers])

  const handleRoleChange = async (userId, newRole) => {
    setUpdating((u) => ({ ...u, [userId]: true }))
    try {
      await userApi.updateRole(userId, newRole)
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role: newRole } : u))
      toast.success('Role updated')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Role update failed')
    } finally {
      setUpdating((u) => ({ ...u, [userId]: false }))
    }
  }

  const handleStatusToggle = async (userId, currentStatus) => {
    setUpdating((u) => ({ ...u, [userId]: true }))
    try {
      await userApi.updateStatus(userId, !currentStatus)
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, isActive: !currentStatus } : u))
      toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Status update failed')
    } finally {
      setUpdating((u) => ({ ...u, [userId]: false }))
    }
  }

  const initials = (name) =>
    name ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : '?'

  return (
    <AppLayout
      title="Users"
      subtitle={`${users.length} registered users`}
      actions={
        <button id="refresh-users" className="btn btn-secondary btn-sm" onClick={loadUsers} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'spin' : ''} />
          Refresh
        </button>
      }
    >
      {loading ? (
        <div className="loader"><div className="spinner" /></div>
      ) : users.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Shield size={48} /></div>
          <div className="empty-state-title">No users found</div>
        </div>
      ) : (
        <div className="table-wrapper">
          <table id="users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = u.id === me?.id
                const busy   = updating[u.id]
                return (
                  <tr key={u.id} id={`user-row-${u.id}`}>
                    {/* Avatar + Name */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 13, fontWeight: 700, color: 'white',
                          }}
                        >
                          {initials(u.name)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>
                            {u.name}
                            {isSelf && (
                              <span className="badge badge-purple" style={{ marginLeft: 8, fontSize: 10 }}>You</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Email */}
                    <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>

                    {/* Role Selector */}
                    <td>
                      <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                        <select
                          id={`role-select-${u.id}`}
                          className="form-input"
                          style={{ width: 110, paddingRight: '28px', fontSize: 13, padding: '6px 28px 6px 10px' }}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          disabled={busy || isSelf}
                          title={isSelf ? "You can't change your own role" : undefined}
                        >
                          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </div>
                    </td>

                    {/* Status */}
                    <td>
                      <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                        {u.isActive ? <UserCheck size={11} /> : <UserX size={11} />}
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    {/* Joined */}
                    <td style={{ color: 'var(--text-secondary)' }}>{fmtDate(u.createdAt)}</td>

                    {/* Actions */}
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          id={`toggle-status-${u.id}`}
                          className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`}
                          disabled={busy || isSelf}
                          title={isSelf ? "You can't deactivate yourself" : ''}
                          onClick={() => handleStatusToggle(u.id, u.isActive)}
                        >
                          {busy ? (
                            <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
                          ) : u.isActive ? (
                            <><UserX size={13} /> Deactivate</>
                          ) : (
                            <><UserCheck size={13} /> Activate</>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  )
}

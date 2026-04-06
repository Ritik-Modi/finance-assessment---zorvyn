import { useState, useEffect, useCallback } from 'react'
import {
  Plus, Search, Filter, Pencil, Trash2, ArrowUpCircle, ArrowDownCircle,
  ChevronLeft, ChevronRight, X
} from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import { transactionApi } from '../api/services.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const CATEGORIES = [
  'Salary', 'Freelance', 'Investment', 'Rental', 'Business',
  'Food', 'Transport', 'Entertainment', 'Utilities', 'Healthcare',
  'Education', 'Shopping', 'EMI', 'Insurance', 'Other'
]

function fmtCurrency(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n))
}

function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

// ─── Transaction Modal ─────────────────────────────────────────────────────
function TransactionModal({ editing, onClose, onSave }) {
  const [form, setForm] = useState(
    editing
      ? {
          amount:   String(editing.amount),
          type:     editing.type,
          category: editing.category,
          date:     editing.date?.slice(0, 10),
          notes:    editing.notes || '',
        }
      : { amount: '', type: 'INCOME', category: 'Other', date: new Date().toISOString().slice(0, 10), notes: '' }
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const toast = useToast()

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
      setError('Amount must be a positive number')
      return
    }
    setLoading(true)
    setError('')
    try {
      const payload = { ...form, amount: Number(form.amount) }
      if (editing) {
        await transactionApi.update(editing.id, payload)
        toast.success('Transaction updated')
      } else {
        await transactionApi.create(payload)
        toast.success('Transaction created')
      }
      onSave()
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Something went wrong'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{editing ? 'Edit Transaction' : 'Add Transaction'}</h2>
          <button className="btn btn-ghost btn-icon" id="modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="tx-amount">Amount (₹)</label>
                <input
                  id="tx-amount"
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="form-input"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tx-type">Type</label>
                <select id="tx-type" name="type" className="form-input" value={form.type} onChange={handleChange}>
                  <option value="INCOME">Income</option>
                  <option value="EXPENSE">Expense</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="tx-category">Category</label>
                <select id="tx-category" name="category" className="form-input" value={form.category} onChange={handleChange}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tx-date">Date</label>
                <input id="tx-date" name="date" type="date" className="form-input" value={form.date} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tx-notes">Notes (optional)</label>
              <textarea
                id="tx-notes"
                name="notes"
                className="form-input"
                placeholder="Add a note..."
                rows={3}
                value={form.notes}
                onChange={handleChange}
                style={{ resize: 'vertical' }}
              />
            </div>

            {error && <p className="form-error">{error}</p>}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button id="modal-save" type="submit" className="btn btn-primary" disabled={loading}>
              {loading
                ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                : editing ? 'Save changes' : 'Add transaction'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Delete Confirm Modal ──────────────────────────────────────────────────
function DeleteModal({ tx, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
    setLoading(true)
    await onConfirm(tx.id)
    setLoading(false)
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 380 }}>
        <div className="modal-header">
          <h2 className="modal-title">Delete Transaction</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Are you sure you want to delete this transaction? This action cannot be undone.
          </p>
          <div className="card" style={{ padding: '14px 16px', marginTop: 0 }}>
            <p style={{ fontWeight: 600 }}>{tx.category}</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: 4 }}>{fmtCurrency(tx.amount)} · {fmtDate(tx.date)}</p>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button id="confirm-delete" className="btn btn-danger" onClick={handleDelete} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────
export default function TransactionsPage() {
  const { isAdmin } = useAuth()
  const toast = useToast()

  const [transactions, setTransactions] = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 })
  const [loading, setLoading] = useState(true)

  // Filters
  const [filters, setFilters] = useState({ type: '', category: '', dateFrom: '', dateTo: '', search: '' })
  const [page, setPage] = useState(1)

  // Modals
  const [addOpen, setAddOpen] = useState(false)
  const [editTx, setEditTx] = useState(null)
  const [deleteTx, setDeleteTx] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 10 }
      if (filters.type)     params.type     = filters.type
      if (filters.category) params.category = filters.category
      if (filters.dateFrom) params.dateFrom = filters.dateFrom
      if (filters.dateTo)   params.dateTo   = filters.dateTo
      const res = await transactionApi.getAll(params)
      const d = res.data.data
      setTransactions(d.transactions || d.data || d || [])
      if (d.pagination) setPagination(d.pagination)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load transactions')
    } finally {
      setLoading(false)
    }
  }, [page, filters])

  useEffect(() => { loadData() }, [loadData])

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value })
    setPage(1)
  }

  const clearFilters = () => {
    setFilters({ type: '', category: '', dateFrom: '', dateTo: '', search: '' })
    setPage(1)
  }

  const handleDelete = async (id) => {
    try {
      await transactionApi.delete(id)
      toast.success('Transaction deleted')
      setDeleteTx(null)
      loadData()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed')
    }
  }

  const hasFilters = filters.type || filters.category || filters.dateFrom || filters.dateTo

  return (
    <AppLayout
      title="Transactions"
      subtitle={`${pagination.total || 0} transactions total`}
      actions={
        isAdmin && (
          <button id="add-transaction-btn" className="btn btn-primary" onClick={() => setAddOpen(true)}>
            <Plus size={16} /> Add Transaction
          </button>
        )
      }
    >
      {/* Filters */}
      <div className="filters-bar">
        <select
          id="filter-type"
          name="type"
          className="form-input"
          style={{ width: 140 }}
          value={filters.type}
          onChange={handleFilterChange}
        >
          <option value="">All Types</option>
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
        </select>

        <select
          id="filter-category"
          name="category"
          className="form-input"
          style={{ width: 160 }}
          value={filters.category}
          onChange={handleFilterChange}
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <input
          id="filter-date-from"
          name="dateFrom"
          type="date"
          className="form-input"
          style={{ width: 150 }}
          value={filters.dateFrom}
          onChange={handleFilterChange}
        />
        <span style={{ color: 'var(--text-tertiary)', fontSize: 13 }}>to</span>
        <input
          id="filter-date-to"
          name="dateTo"
          type="date"
          className="form-input"
          style={{ width: 150 }}
          value={filters.dateTo}
          onChange={handleFilterChange}
        />

        {hasFilters && (
          <button id="clear-filters" className="btn btn-ghost btn-sm" onClick={clearFilters}>
            <X size={14} /> Clear
          </button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <div className="loader"><div className="spinner" /></div>
      ) : transactions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><ArrowUpCircle size={48} /></div>
          <div className="empty-state-title">No transactions found</div>
          <p className="empty-state-desc">
            {hasFilters ? 'Try adjusting your filters.' : 'Add your first transaction to get started.'}
          </p>
          {isAdmin && !hasFilters && (
            <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setAddOpen(true)}>
              <Plus size={16} /> Add Transaction
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table id="transactions-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Notes</th>
                  {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>
                      <span className={`badge ${tx.type === 'INCOME' ? 'badge-success' : 'badge-danger'}`}>
                        {tx.type === 'INCOME'
                          ? <ArrowUpCircle size={11} />
                          : <ArrowDownCircle size={11} />
                        }
                        {tx.type}
                      </span>
                    </td>
                    <td>{tx.category}</td>
                    <td style={{ fontWeight: 600, color: tx.type === 'INCOME' ? 'var(--success)' : 'var(--danger)' }}>
                      {tx.type === 'EXPENSE' ? '−' : '+'}{fmtCurrency(tx.amount)}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{fmtDate(tx.date)}</td>
                    <td style={{ color: 'var(--text-secondary)', maxWidth: 200 }} className="truncate">
                      {tx.notes || <span style={{ color: 'var(--text-tertiary)' }}>—</span>}
                    </td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button
                            className="btn btn-ghost btn-icon"
                            id={`edit-tx-${tx.id}`}
                            title="Edit"
                            onClick={() => setEditTx(tx)}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            className="btn btn-ghost btn-icon"
                            id={`delete-tx-${tx.id}`}
                            title="Delete"
                            onClick={() => setDeleteTx(tx)}
                            style={{ color: 'var(--danger)' }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="pagination">
            <span className="pagination-info">
              Showing {((page - 1) * 10) + 1}–{Math.min(page * 10, pagination.total)} of {pagination.total}
            </span>
            <div className="pagination-controls">
              <button
                className="page-btn"
                id="prev-page"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                .filter((p) => Math.abs(p - page) <= 2)
                .map((p) => (
                  <button
                    key={p}
                    className={`page-btn ${p === page ? 'active' : ''}`}
                    id={`page-${p}`}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
              <button
                className="page-btn"
                id="next-page"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Modals */}
      {(addOpen || editTx) && (
        <TransactionModal
          editing={editTx}
          onClose={() => { setAddOpen(false); setEditTx(null) }}
          onSave={() => { setAddOpen(false); setEditTx(null); loadData() }}
        />
      )}
      {deleteTx && (
        <DeleteModal
          tx={deleteTx}
          onClose={() => setDeleteTx(null)}
          onConfirm={handleDelete}
        />
      )}
    </AppLayout>
  )
}

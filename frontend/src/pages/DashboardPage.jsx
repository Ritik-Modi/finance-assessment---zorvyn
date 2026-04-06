import { useState, useEffect } from 'react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts'
import { TrendingUp, TrendingDown, DollarSign, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import { dashboardApi } from '../api/services.js'
import { useAuth } from '../context/AuthContext.jsx'

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6']

function fmtCurrency(n) {
  if (n === undefined || n === null) return '—'
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
}

function fmtShort(n) {
  if (!n) return '0'
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`
  if (n >= 1000)   return `₹${(n / 1000).toFixed(1)}K`
  return `₹${n}`
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-panel" style={{ padding: '12px 16px', fontSize: '13px', minWidth: 140 }}>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 600 }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color, marginTop: 4 }}>
          {p.name}: {fmtShort(p.value)}
        </p>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const { isAnalyst } = useAuth()
  const [summary, setSummary] = useState(null)
  const [categories, setCategories] = useState([])
  const [trends, setTrends] = useState([])
  const [period, setPeriod] = useState('monthly')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAnalyst) return
    let active = true
    const load = async () => {
      // Fetch each independently so one failure doesn't block the others
      try {
        const s = await dashboardApi.getSummary()
        if (active) setSummary(s.data.data)
      } catch (e) { console.error('Summary failed:', e?.response?.data?.error || e.message) }

      try {
        const c = await dashboardApi.getByCategory()
        if (active) setCategories(c.data.data || [])
      } catch (e) { console.error('Categories failed:', e?.response?.data?.error || e.message) }

      try {
        const t = await dashboardApi.getTrends(period)
        if (active) setTrends(t.data.data || [])
      } catch (e) { console.error('Trends failed:', e?.response?.data?.error || e.message) }

      if (active) setLoading(false)
    }
    load()
    return () => { active = false }
  }, [period, isAnalyst])

  useEffect(() => {
    if (isAnalyst) return
    setLoading(false)
  }, [isAnalyst])

  if (!isAnalyst) {
    return (
      <AppLayout title="Dashboard" subtitle="Financial overview">
        <div className="empty-state" style={{ marginTop: 80 }}>
          <div className="empty-state-icon">
            <Activity size={48} />
          </div>
          <div className="empty-state-title">Access Restricted</div>
          <p className="empty-state-desc">
            Dashboard analytics require Analyst or Admin role. Contact your administrator to upgrade your access.
          </p>
        </div>
      </AppLayout>
    )
  }

  const net = (summary?.totalIncome ?? 0) - (summary?.totalExpense ?? 0)
  const netPositive = net >= 0

  const statCards = [
    {
      id: 'total-income',
      label: 'Total Income',
      value: fmtCurrency(summary?.totalIncome),
      icon: TrendingUp,
      iconBg: 'var(--success-light)',
      iconColor: 'var(--success)',
      change: null,
    },
    {
      id: 'total-expense',
      label: 'Total Expenses',
      value: fmtCurrency(summary?.totalExpense),
      icon: TrendingDown,
      iconBg: 'var(--danger-light)',
      iconColor: 'var(--danger)',
      change: null,
    },
    {
      id: 'net-balance',
      label: 'Net Balance',
      value: fmtCurrency(Math.abs(net)),
      icon: DollarSign,
      iconBg: netPositive ? 'var(--success-light)' : 'var(--danger-light)',
      iconColor: netPositive ? 'var(--success)' : 'var(--danger)',
      change: netPositive ? 'surplus' : 'deficit',
    },
    {
      id: 'total-transactions',
      label: 'Transactions',
      // backend returns transactionCount as { income, expense, total }
      value: summary?.transactionCount?.total ?? summary?.transactionCount ?? '—',
      icon: Activity,
      iconBg: 'var(--info-light)',
      iconColor: 'var(--info)',
      change: null,
    },
  ]

  // Backend returns a flat array [{category, type, total}] — split by type
  const flatCategories = Array.isArray(categories) ? categories : []
  const incomeCategories = flatCategories
    .filter((c) => c.type === 'INCOME')
    .map((c, i) => ({ name: c.category, value: Number(c.total), color: COLORS[i % COLORS.length] }))
  const expenseCategories = flatCategories
    .filter((c) => c.type === 'EXPENSE')
    .map((c, i) => ({ name: c.category, value: Number(c.total), color: COLORS[(i + 4) % COLORS.length] }))

  // Backend trends: raw SQL rows [{period: Date, type: 'INCOME'|'EXPENSE', total}]
  // Pivot into [{period: string, Income: n, Expense: n}] per period
  const trendMap = {}
  for (const row of trends) {
    const label = row.period
      ? new Date(row.period).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
      : (row.week || row.month || String(row.period))
    if (!trendMap[label]) trendMap[label] = { period: label, Income: 0, Expense: 0 }
    if (row.type === 'INCOME')  trendMap[label].Income  = Number(row.total || 0)
    if (row.type === 'EXPENSE') trendMap[label].Expense = Number(row.total || 0)
  }
  const trendData = Object.values(trendMap)

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Financial overview and analytics"
      actions={
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            id="period-monthly"
            className={`btn btn-sm ${period === 'monthly' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setPeriod('monthly')}
          >Monthly</button>
          <button
            id="period-weekly"
            className={`btn btn-sm ${period === 'weekly' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setPeriod('weekly')}
          >Weekly</button>
        </div>
      }
    >
      {loading ? (
        <div className="loader"><div className="spinner" /></div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="stat-cards-grid">
            {statCards.map((s) => {
              const Icon = s.icon
              return (
                <div key={s.id} id={s.id} className="stat-card">
                  <div className="stat-card-icon" style={{ background: s.iconBg }}>
                    <Icon size={22} color={s.iconColor} />
                  </div>
                  <div className="stat-card-value">{s.value}</div>
                  <div className="stat-card-label">{s.label}</div>
                  {s.change && (
                    <div
                      className="stat-card-change"
                      style={{ color: s.change === 'surplus' ? 'var(--success)' : 'var(--danger)' }}
                    >
                      {s.change === 'surplus' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      {s.change === 'surplus' ? 'Surplus' : 'Deficit'}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Trend Chart */}
          {trendData.length > 0 && (
            <div className="chart-card" style={{ marginBottom: '20px' }} id="trend-chart">
              <div className="chart-header">
                <div>
                  <div className="chart-title">Income vs Expenses</div>
                  <div className="chart-subtitle">{period === 'monthly' ? 'Monthly' : 'Weekly'} trend</div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={trendData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <defs>
                    <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="period" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={fmtShort} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '13px', color: '#94a3b8' }} />
                  <Area type="monotone" dataKey="Income" stroke="#10b981" strokeWidth={2.5} fill="url(#incomeGrad)" dot={{ r: 3, fill: '#10b981' }} />
                  <Area type="monotone" dataKey="Expense" stroke="#ef4444" strokeWidth={2.5} fill="url(#expenseGrad)" dot={{ r: 3, fill: '#ef4444' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Pie Charts */}
          {(incomeCategories.length > 0 || expenseCategories.length > 0) && (
            <div className="charts-grid">
              {incomeCategories.length > 0 && (
                <div className="chart-card" id="income-by-category">
                  <div className="chart-header">
                    <div>
                      <div className="chart-title">Income by Category</div>
                      <div className="chart-subtitle">Distribution breakdown</div>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={incomeCategories}
                        cx="50%" cy="50%"
                        innerRadius={65} outerRadius={100}
                        paddingAngle={3}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {incomeCategories.map((c) => (
                          <Cell key={c.name} fill={c.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => fmtShort(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {expenseCategories.length > 0 && (
                <div className="chart-card" id="expense-by-category">
                  <div className="chart-header">
                    <div>
                      <div className="chart-title">Expenses by Category</div>
                      <div className="chart-subtitle">Where your money goes</div>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={expenseCategories} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={fmtShort} />
                      <Tooltip formatter={(v) => fmtShort(v)} contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', color: '#0f172a' }} />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {expenseCategories.map((c) => (
                          <Cell key={c.name} fill={c.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {!summary && (
            <div className="empty-state">
              <div className="empty-state-icon"><Activity size={48} /></div>
              <div className="empty-state-title">No data yet</div>
              <p className="empty-state-desc">Add some transactions to see analytics here.</p>
            </div>
          )}
        </>
      )}
    </AppLayout>
  )
}

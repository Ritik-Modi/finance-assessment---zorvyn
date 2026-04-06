import { useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, ArrowLeftRight, Users, LogOut, TrendingUp,
  DollarSign, BarChart2
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const NAV_ITEMS = [
  { path: '/dashboard',    label: 'Dashboard',     icon: LayoutDashboard, minRole: 'VIEWER'  },
  { path: '/transactions', label: 'Transactions',  icon: ArrowLeftRight,  minRole: 'VIEWER'  },
  { path: '/users',        label: 'Users',         icon: Users,           minRole: 'ADMIN'   },
]

const ROLE_LEVEL = { VIEWER: 1, ANALYST: 2, ADMIN: 3 }

export default function Sidebar() {
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const handleLogout = () => {
    logout()
    toast.info('Logged out successfully')
    navigate('/login')
  }

  const userLevel = ROLE_LEVEL[user?.role] || 0

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <TrendingUp size={20} color="white" />
        </div>
        <span className="sidebar-logo-text">FinanceOS</span>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <span className="nav-section-label">Menu</span>
        {NAV_ITEMS.filter((item) => userLevel >= ROLE_LEVEL[item.minRole]).map((item) => {
          const Icon = item.icon
          const active = pathname.startsWith(item.path)
          return (
            <button
              key={item.path}
              className={`nav-item ${active ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <Icon size={18} className="nav-icon" />
              {item.label}
            </button>
          )
        })}
      </nav>

      {/* User & Logout */}
      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">{initials}</div>
          <div className="user-details">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
        <div className="divider" style={{ margin: '8px 0' }} />
        <button className="nav-item" onClick={handleLogout}>
          <LogOut size={18} className="nav-icon" />
          Sign out
        </button>
      </div>
    </aside>
  )
}

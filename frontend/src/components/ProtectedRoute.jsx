import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) return <Navigate to="/login" replace />

  if (requiredRole) {
    const roleLevel = { VIEWER: 1, ANALYST: 2, ADMIN: 3 }
    if ((roleLevel[user?.role] || 0) < (roleLevel[requiredRole] || 0)) {
      return <Navigate to="/dashboard" replace />
    }
  }

  return children
}

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import { ProtectedRoute } from './components/ProtectedRoute.jsx'

import LoginPage       from './pages/LoginPage.jsx'
import RegisterPage    from './pages/RegisterPage.jsx'
import DashboardPage   from './pages/DashboardPage.jsx'
import TransactionsPage from './pages/TransactionsPage.jsx'
import UsersPage       from './pages/UsersPage.jsx'

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected */}
            <Route path="/dashboard" element={
              <ProtectedRoute><DashboardPage /></ProtectedRoute>
            } />
            <Route path="/transactions" element={
              <ProtectedRoute><TransactionsPage /></ProtectedRoute>
            } />
            <Route path="/users" element={
              <ProtectedRoute requiredRole="ADMIN"><UsersPage /></ProtectedRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}

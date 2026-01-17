import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext.jsx'
import { useAuth } from '../hooks/useAuth'
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import AdminDashboard from '../pages/admin/Dashboard'
import VolunteerDashboard from '../pages/volunteer/Dashboard'

function Protected({ children, allowRoles }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <div className="min-h-screen grid place-items-center">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  if (allowRoles && profile && !allowRoles.includes(profile.role)) {
    return <Navigate to="/" replace />
  }
  return children
}

function RootRedirect() {
  const { user, profile } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (profile?.role === 'admin') return <Navigate to="/admin/dashboard" replace />
  return <Navigate to="/volunteer/dashboard" replace />
}

export default function AppRouter() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/admin/dashboard"
            element={
              <Protected allowRoles={['admin']}>
                <AdminDashboard />
              </Protected>
            }
          />
          <Route
            path="/volunteer/dashboard"
            element={
              <Protected allowRoles={['volunteer']}>
                <VolunteerDashboard />
              </Protected>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

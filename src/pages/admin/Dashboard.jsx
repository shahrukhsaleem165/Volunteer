import { useAuth } from '../../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import EventForm from '../../components/EventForm'
import AdminEventsList from '../../components/AdminEventsList'
import AdminStats from '../../components/AdminStats'

export default function AdminDashboard() {
  const { user, profile, logout } = useAuth()
  const nav = useNavigate()

  async function onLogout() {
    await logout()
    nav('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
            <p className="text-sm text-gray-600">Welcome {profile?.name || user?.email}</p>
          </div>
          <button className="px-3 py-2 bg-gray-200 rounded" onClick={onLogout}>Logout</button>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-white rounded shadow p-4">
            <h2 className="font-medium mb-2">Create Event</h2>
            <EventForm />
          </div>
          <div className="bg-white rounded shadow p-4">
            <h2 className="font-medium mb-2">Your Events</h2>
            <AdminEventsList />
          </div>
        </div>
        <div className="mt-6">
          <AdminStats />
        </div>
      </div>
    </div>
  )
}

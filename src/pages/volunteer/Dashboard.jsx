import { useAuth } from '../../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import PublicEvents from '../../components/PublicEvents'
import UserStats from '../../components/UserStats'
import EventForm from '../../components/EventForm'
import AdminEventsList from '../../components/AdminEventsList'

export default function VolunteerDashboard() {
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
            <h1 className="text-2xl font-semibold">Volunteer Dashboard</h1>
            <p className="text-sm text-gray-600">Welcome {profile?.name || user?.email}</p>
          </div>
          <button className="px-3 py-2 bg-gray-200 rounded" onClick={onLogout}>Logout</button>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-white rounded shadow p-4">
            <h2 className="font-medium mb-2">Create Event</h2>
            <p className="text-sm text-gray-600 mb-3">Add a volunteer event you want to host.</p>
            <EventForm />
          </div>
          <div className="bg-white rounded shadow p-4">
            <h2 className="font-medium mb-2">Available Events</h2>
            <PublicEvents />
          </div>
        </div>
        <div className="mt-6">
          <div className="bg-white rounded shadow p-4">
            <h2 className="font-medium mb-2">Your Events</h2>
            <AdminEventsList />
          </div>
        </div>
        <div className="mt-6">
          <UserStats />
        </div>
      </div>
    </div>
  )
}

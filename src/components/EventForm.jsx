import { useState } from 'react'
import { addDoc, collection, serverTimestamp, Timestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../hooks/useAuth'

export default function EventForm() {
  const { user } = useAuth()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [date, setDate] = useState('')
  const [hours, setHours] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    if (!title || !date || !hours) {
      setError('Title, date, and hours are required')
      return
    }
    const hoursNum = Number(hours)
    if (Number.isNaN(hoursNum) || hoursNum <= 0) {
      setError('Hours must be a positive number')
      return
    }
    setSaving(true)
    try {
      await addDoc(collection(db, 'events'), {
        title,
        description,
        location,
        date: Timestamp.fromDate(new Date(date)),
        hours: hoursNum,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      })
      setTitle('')
      setDescription('')
      setLocation('')
      setDate('')
      setHours('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {error && <div className="text-red-600">{error}</div>}
      <div>
        <label className="block text-sm mb-1">Title</label>
        <input className="w-full border rounded px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <label className="block text-sm mb-1">Description</label>
        <textarea className="w-full border rounded px-3 py-2" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div>
        <label className="block text-sm mb-1">Location</label>
        <input className="w-full border rounded px-3 py-2" value={location} onChange={(e) => setLocation(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm mb-1">Date</label>
          <input type="date" className="w-full border rounded px-3 py-2" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">Hours</label>
          <input type="number" min="1" className="w-full border rounded px-3 py-2" value={hours} onChange={(e) => setHours(e.target.value)} />
        </div>
      </div>
      <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50" disabled={saving}>
        {saving ? 'Saving...' : 'Create Event'}
      </button>
    </form>
  )
}

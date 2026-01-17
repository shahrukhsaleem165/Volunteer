import { useEffect, useMemo, useState } from 'react'
import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp, where } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../hooks/useAuth'

export default function PublicEvents() {
  const { user } = useAuth()
  const [events, setEvents] = useState([])
  const [registrations, setRegistrations] = useState([])
  const registeredSet = useMemo(() => new Set(registrations.map((r) => r.eventId)), [registrations])
  const [savingId, setSavingId] = useState(null)

  useEffect(() => {
    const q = query(collection(db, 'events'), orderBy('date', 'asc'))
    const unsub = onSnapshot(q, (snap) => {
      setEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return () => unsub()
  }, [])

  useEffect(() => {
    if (!user) return
    const q = query(collection(db, 'registrations'), where('userId', '==', user.uid))
    const unsub = onSnapshot(q, (snap) => {
      setRegistrations(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return () => unsub()
  }, [user])

  async function register(e) {
    if (!user) return
    if (registeredSet.has(e.id)) return
    setSavingId(e.id)
    try {
      await addDoc(collection(db, 'registrations'), {
        eventId: e.id,
        userId: user.uid,
        hours: e.hours,
        status: 'registered',
        registeredAt: serverTimestamp(),
        eventOwnerId: e.createdBy,
        eventDate: e.date,
      })
    } finally {
      setSavingId(null)
    }
  }

  if (!events.length) {
    return <div className="text-sm text-gray-600">No events available</div>
  }

  return (
    <ul className="space-y-3">
      {events.map((e) => {
        const already = registeredSet.has(e.id)
        return (
          <li key={e.id} className="border rounded p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{e.title}</div>
              <div className="text-sm text-gray-600">{e.description}</div>
              <div className="text-sm mt-1">
                <span className="mr-3">Location: {e.location || '-'}</span>
                <span className="mr-3">Date: {e.date?.toDate?.().toLocaleDateString?.() || '-'}</span>
                <span>Hours: {e.hours}</span>
              </div>
            </div>
            <div>
              {already ? (
                <span className="px-3 py-1 rounded bg-gray-200 text-gray-700 text-sm">Already Registered</span>
              ) : (
                <button
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                  disabled={savingId === e.id}
                  onClick={() => register(e)}
                >
                  {savingId === e.id ? 'Registering...' : 'Register'}
                </button>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

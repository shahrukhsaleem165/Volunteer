import { useEffect, useState } from 'react'
import { collection, onSnapshot, orderBy, query, where, doc, updateDoc, deleteDoc, Timestamp, getDocs } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../hooks/useAuth'

export default function AdminEventsList() {
  const { user } = useAuth()
  const [events, setEvents] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({ title: '', description: '', location: '', date: '', hours: '' })
  const [savingId, setSavingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    if (!user) return
    const q = query(
      collection(db, 'events'),
      where('createdBy', '==', user.uid),
      orderBy('createdAt', 'desc')
    )
    const unsub = onSnapshot(q, (snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      setEvents(rows)
    })
    return () => unsub()
  }, [user])

  if (!events.length) {
    return <div className="text-sm text-gray-600">No events yet</div>
  }

  return (
    <ul className="space-y-3">
      {events.map((e) => {
        const isEditing = editingId === e.id
        return (
          <li key={e.id} className="border rounded p-3">
            {!isEditing ? (
              <>
                <div className="flex items-center justify-between">
                  <div className="font-medium">{e.title}</div>
                  <div className="flex gap-2">
                    <button
                      className="px-2 py-1 text-sm rounded bg-gray-200"
                      onClick={() => {
                        setEditingId(e.id)
                        setEditForm({
                          title: e.title || '',
                          description: e.description || '',
                          location: e.location || '',
                          date: e.date?.toDate?.()?.toISOString()?.slice(0, 10) || '',
                          hours: String(e.hours ?? ''),
                        })
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="px-2 py-1 text-sm rounded bg-red-600 text-white disabled:opacity-50"
                      disabled={deletingId === e.id}
                      onClick={async () => {
                        setDeletingId(e.id)
                        try {
                          await deleteDoc(doc(db, 'events', e.id))
                          const regsQ = query(collection(db, 'registrations'), where('eventId', '==', e.id))
                          const regsSnap = await getDocs(regsQ)
                          const ops = regsSnap.docs.map((d) => deleteDoc(doc(db, 'registrations', d.id)))
                          await Promise.allSettled(ops)
                        } finally {
                          setDeletingId(null)
                        }
                      }}
                    >
                      {deletingId === e.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
                <div className="text-sm text-gray-600">{e.description}</div>
                <div className="text-sm mt-1">
                  <span className="mr-3">Location: {e.location || '-'}</span>
                  <span className="mr-3">Date: {e.date?.toDate?.().toLocaleDateString?.() || '-'}</span>
                  <span>Hours: {e.hours}</span>
                </div>
              </>
            ) : (
              <form
                className="space-y-2"
                onSubmit={async (ev) => {
                  ev.preventDefault()
                  setSavingId(e.id)
                  try {
                    await updateDoc(doc(db, 'events', e.id), {
                      title: editForm.title,
                      description: editForm.description,
                      location: editForm.location,
                      date: editForm.date ? Timestamp.fromDate(new Date(editForm.date)) : e.date,
                      hours: Number(editForm.hours) || e.hours,
                    })
                    const regsQ = query(collection(db, 'registrations'), where('eventId', '==', e.id))
                    const regsSnap = await getDocs(regsQ)
                    const ops = regsSnap.docs.map((d) =>
                      updateDoc(doc(db, 'registrations', d.id), {
                        hours: Number(editForm.hours) || e.hours,
                        eventDate: editForm.date ? Timestamp.fromDate(new Date(editForm.date)) : e.date,
                      })
                    )
                    await Promise.allSettled(ops)
                    setEditingId(null)
                  } finally {
                    setSavingId(null)
                  }
                }}
              >
                <div className="grid md:grid-cols-2 gap-2">
                  <input
                    className="border rounded px-2 py-1"
                    placeholder="Title"
                    value={editForm.title}
                    onChange={(ev) => setEditForm({ ...editForm, title: ev.target.value })}
                  />
                  <input
                    className="border rounded px-2 py-1"
                    placeholder="Location"
                    value={editForm.location}
                    onChange={(ev) => setEditForm({ ...editForm, location: ev.target.value })}
                  />
                  <input
                    type="date"
                    className="border rounded px-2 py-1"
                    value={editForm.date}
                    onChange={(ev) => setEditForm({ ...editForm, date: ev.target.value })}
                  />
                  <input
                    type="number"
                    min="1"
                    className="border rounded px-2 py-1"
                    value={editForm.hours}
                    onChange={(ev) => setEditForm({ ...editForm, hours: ev.target.value })}
                  />
                </div>
                <textarea
                  className="border rounded px-2 py-1 w-full"
                  placeholder="Description"
                  value={editForm.description}
                  onChange={(ev) => setEditForm({ ...editForm, description: ev.target.value })}
                />
                <div className="flex gap-2">
                  <button
                    className="px-3 py-1 rounded bg-blue-600 text-white disabled:opacity-50"
                    disabled={savingId === e.id}
                  >
                    {savingId === e.id ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    type="button"
                    className="px-3 py-1 rounded bg-gray-200"
                    onClick={() => setEditingId(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </li>
        )
      })}
    </ul>
  )
}

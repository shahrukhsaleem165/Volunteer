import { useEffect, useMemo, useState } from 'react'
import { collection, onSnapshot, query, where, doc, getDoc, deleteDoc, orderBy } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../hooks/useAuth'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export default function UserStats() {
  const { user } = useAuth()
  const [regs, setRegs] = useState([])
  const [ownEvents, setOwnEvents] = useState([])

  useEffect(() => {
    if (!user) return
    const q = query(collection(db, 'registrations'), where('userId', '==', user.uid))
    const unsub = onSnapshot(q, (snap) => {
      setRegs(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return () => unsub()
  }, [user])

  useEffect(() => {
    if (!user) return
    const q = query(collection(db, 'events'), where('createdBy', '==', user.uid), orderBy('date', 'asc'))
    const unsub = onSnapshot(q, (snap) => {
      setOwnEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return () => unsub()
  }, [user])

  useEffect(() => {
    if (!user || !regs.length) return
    ;(async () => {
      const ops = []
      for (const r of regs) {
        try {
          const evSnap = await getDoc(doc(db, 'events', r.eventId))
          if (!evSnap.exists()) {
            ops.push(deleteDoc(doc(db, 'registrations', r.id)))
          }
        } catch {
          // ignore
        }
      }
      if (ops.length) {
        await Promise.allSettled(ops)
      }
    })()
  }, [regs, user])

  const regEventIds = useMemo(() => new Set(regs.map((r) => r.eventId)), [regs])
  const ownEventsNotRegistered = useMemo(() => ownEvents.filter((e) => !regEventIds.has(e.id)), [ownEvents, regEventIds])

  const totalHours = useMemo(() => {
    const regHours = regs.reduce((sum, r) => sum + (Number(r.hours) || 0), 0)
    const ownHours = ownEventsNotRegistered.reduce((sum, e) => sum + (Number(e.hours) || 0), 0)
    return regHours + ownHours
  }, [regs, ownEventsNotRegistered])

  const eventsAttended = useMemo(() => regs.length + ownEventsNotRegistered.length, [regs.length, ownEventsNotRegistered.length])

  const byEvent = useMemo(() => {
    const map = new Map()
    for (const r of regs) {
      const key = r.eventId
      map.set(key, (map.get(key) || 0) + (Number(r.hours) || 0))
    }
    for (const e of ownEventsNotRegistered) {
      const key = e.id
      map.set(key, (map.get(key) || 0) + (Number(e.hours) || 0))
    }
    return Array.from(map.entries()).map(([eventId, hours]) => ({ eventId, hours }))
  }, [regs, ownEventsNotRegistered])

  const byDate = useMemo(() => {
    const map = new Map()
    for (const r of regs) {
      const d = r.eventDate?.toDate?.()
      const key = d ? d.toLocaleDateString() : 'Unknown'
      map.set(key, (map.get(key) || 0) + (Number(r.hours) || 0))
    }
    for (const e of ownEventsNotRegistered) {
      const d = e.date?.toDate?.()
      const key = d ? d.toLocaleDateString() : 'Unknown'
      map.set(key, (map.get(key) || 0) + (Number(e.hours) || 0))
    }
    return Array.from(map.entries()).map(([date, hours]) => ({ date, hours }))
  }, [regs, ownEventsNotRegistered])

  const colors = ['#3b82f6', '#22c55e', '#ef4444', '#eab308', '#8b5cf6', '#06b6d4']

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="bg-white rounded shadow p-4">
        <div className="text-sm text-gray-600 mb-2">Summary</div>
        <div className="flex gap-6">
          <div>
            <div className="text-2xl font-semibold">{totalHours}</div>
            <div className="text-sm">Total hours</div>
          </div>
          <div>
            <div className="text-2xl font-semibold">{eventsAttended}</div>
            <div className="text-sm">Events attended</div>
          </div>
        </div>
      </div>
      <div className="bg-white rounded shadow p-4">
        <div className="font-medium mb-2">Hours by date</div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byDate}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="hours" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="bg-white rounded shadow p-4 md:col-span-2">
        <div className="font-medium mb-2">Hours by event</div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={byEvent} dataKey="hours" nameKey="eventId" outerRadius={120}>
                {byEvent.map((_, i) => (
                  <Cell key={i} fill={colors[i % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

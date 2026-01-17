import { useEffect, useMemo, useState } from 'react'
import { collection, onSnapshot, query, where, doc, getDoc, deleteDoc } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../hooks/useAuth'

export default function AdminStats() {
  const { user } = useAuth()
  const [regs, setRegs] = useState([])

  useEffect(() => {
    if (!user) return
    const q = query(collection(db, 'registrations'), where('eventOwnerId', '==', user.uid))
    const unsub = onSnapshot(q, (snap) => {
      setRegs(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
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

  const totalVolunteers = useMemo(() => {
    const set = new Set(regs.map((r) => r.userId))
    return set.size
  }, [regs])

  const totalHours = useMemo(() => regs.reduce((sum, r) => sum + (Number(r.hours) || 0), 0), [regs])

  return (
    <div className="bg-white rounded shadow p-4">
      <div className="text-sm text-gray-600 mb-2">Organization Stats</div>
      <div className="flex gap-6">
        <div>
          <div className="text-2xl font-semibold">{totalVolunteers}</div>
          <div className="text-sm">Total volunteers</div>
        </div>
        <div>
          <div className="text-2xl font-semibold">{totalHours}</div>
          <div className="text-sm">Total hours</div>
        </div>
      </div>
    </div>
  )
}

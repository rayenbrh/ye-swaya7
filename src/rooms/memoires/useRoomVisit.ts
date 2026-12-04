// Shared visit state for the five memory rooms: phase, year slider, camera stations.
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { entryOf, type Phase, type VisitRoom } from '../../core/progress'
import { useProgress } from '../../core/store'
import { useFutureMemory, useMemoryLevel } from '../../kit/hooks'
import { useCamera } from '../../museum/camera/store'
import type { Shotlist, Station, Vec3 } from '../../museum/camera/types'

export interface RoomObject {
  id: string
  /** local position (past centre at 0; room group sits at world z = −7) */
  pos: Vec3
  label: string
}

const toWorld = (p: Vec3): Vec3 => [p[0], p[1], p[2] - 7]

export interface RoomVisit {
  id: VisitRoom
  phase: Phase
  memory: number
  futureMemory: number
  year: number
  setYear: (y: number) => void
  choiceKey: string
  fragmentId: string
  recordChoice: (value: string) => void
}

const st = (id: string, eye: Vec3, look: Vec3, lens: number, label: string, next: Station['next'] = []): Station => ({
  id,
  eye,
  look,
  lens,
  next,
  label,
  headroom: { yaw: 28, pitch: 14 },
})

/** Stations along −Z: arrival → objects → door → future → fragment → back. */
export function visitShotlist(id: VisitRoom, objects: RoomObject[] = []): Shotlist {
  // hero at past centre (world −7); camera ~6.5 m back at eye height, nothing closer than 2 m
  const hero: Vec3 = [0, 1.05, -7]
  const door: Vec3 = [0, 1.55, -13]
  const fut: Vec3 = [0, 1.2, -20]
  const stations: Station[] = [
    st('arrival', [0, 1.6, -0.5], hero, 34, 'L’entrée', [{ to: objects[0] ? `obj-${objects[0].id}` : 'door' }, { to: 'back' }]),
  ]
  objects.forEach((o, i) => {
    const nextId = i < objects.length - 1 ? `obj-${objects[i + 1].id}` : 'door'
    const prevId = i === 0 ? 'arrival' : `obj-${objects[i - 1].id}`
    const w = toWorld(o.pos)
    stations.push(
      st(`obj-${o.id}`, [w[0] * 0.4, 1.55, w[2] + 2.2], [w[0], w[1] + 0.3, w[2]], 40, o.label, [
        { to: nextId },
        { to: prevId },
      ]),
    )
  })
  stations.push(
    st('door', [0, 1.6, -10.2], door, 35, 'La porte de 2046', [
      { to: objects.length ? `obj-${objects[objects.length - 1].id}` : 'arrival' },
      { to: 'future' },
    ]),
    st('future', [0, 1.6, -16.5], fut, 32, '2046', [{ to: 'door' }, { to: 'fragment' }]),
    st('fragment', [1.4, 1.45, -21], [1.6, 1.1, -22], 45, 'Un petit objet', [{ to: 'future' }, { to: 'back' }]),
    st('back', [0, 1.6, -0.6], [0, 1.4, 2], 32, 'La sortie', [{ to: 'arrival' }]),
  )
  return { space: id, start: 'arrival', stations }
}

export function useRoomVisit(id: VisitRoom, objects: RoomObject[] = []): RoomVisit {
  const phase = useProgress((s) => s.p.phases[id])
  const memory = useMemoryLevel(id)
  const futureMemory = useFutureMemory(id)
  const entry = entryOf(id)!
  const [year, setYear] = useState(2016)
  const objectKey = objects.map((o) => o.id).join(',')
  const shots = useMemo(() => visitShotlist(id, objects), [id, objectKey]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const cam = useCamera.getState()
    // keep the visitor where they are if the space already matches
    const here = cam.shotlist?.space === id ? cam.station ?? undefined : undefined
    cam.setShotlist(shots, here && shots.stations.some((x) => x.id === here) ? here : shots.start)
  }, [id, shots])

  return {
    id,
    phase,
    memory,
    futureMemory,
    year,
    setYear,
    choiceKey: entry.choice,
    fragmentId: entry.fragment,
    recordChoice: (value: string) => useProgress.getState().choose(entry.choice, value),
  }
}

const VisitCtx = createContext<RoomVisit | null>(null)
export const VisitProvider = VisitCtx.Provider
export const useVisit = () => {
  const v = useContext(VisitCtx)
  if (!v) throw new Error('useVisit outside RoomShell')
  return v
}

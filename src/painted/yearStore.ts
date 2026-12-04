import { create } from 'zustand'
import type { VisitRoom } from '../core/progress'

/** Per-room year for painted tint + rail (mirrors 3D useRoomVisit year). */
export const usePaintedYear = create<{
  years: Partial<Record<VisitRoom, number>>
  setYear: (room: VisitRoom, y: number) => void
  yearOf: (room: VisitRoom) => number
}>((set, get) => ({
  years: {},
  setYear: (room, y) => set((s) => ({ years: { ...s.years, [room]: y } })),
  yearOf: (room) => get().years[room] ?? 2016,
}))

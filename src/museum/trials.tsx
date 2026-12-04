// Loads the three team challenges, and keeps a broken one from breaking the museum.
import { Component, useEffect, useState, type ReactNode } from 'react'
import { kindOf, type RoomId, type TrialId } from '../core/progress'
import type { TrialRoomModule } from '../core/roomContext'

const loaders: Record<TrialId, () => Promise<{ default: TrialRoomModule }>> = {
  'salle-1': () => import('../rooms/salle-1-hasard'),
  'salle-2': () => import('../rooms/salle-2-soupcons'),
  'salle-3': () => import('../rooms/salle-3-casse-site'),
}
const cache = new Map<TrialId, Promise<TrialRoomModule>>()

export function loadTrial(id: TrialId) {
  let p = cache.get(id)
  if (!p) {
    p = loaders[id]().then((m) => m.default)
    p.catch(() => cache.delete(id))
    cache.set(id, p)
  }
  return p
}

/** Loads a team room. `error` = the room is broken: show "Salle en restauration". */
export function useTrialModule(id: RoomId | null) {
  const [state, setState] = useState<{ id: RoomId | null; mod: TrialRoomModule | null; error: boolean }>({ id: null, mod: null, error: false })
  useEffect(() => {
    if (!id || kindOf(id) !== 'trial') return
    let alive = true
    loadTrial(id as TrialId)
      .then((mod) => alive && setState({ id, mod, error: false }))
      .catch(() => alive && setState({ id, mod: null, error: true }))
    return () => {
      alive = false
    }
  }, [id])
  return state.id === id ? state : { id, mod: null, error: false }
}

/** A broken room must never break the museum. */
export class RoomBoundary extends Component<{ children: ReactNode; fallback: ReactNode; resetKey: string }, { broken: boolean; key: string }> {
  state = { broken: false, key: this.props.resetKey }
  static getDerivedStateFromError() {
    return { broken: true }
  }
  static getDerivedStateFromProps(p: { resetKey: string }, s: { key: string }) {
    return p.resetKey !== s.key ? { broken: false, key: p.resetKey } : null
  }
  componentDidCatch(e: unknown) {
    console.error('[room] broken, showing "Salle en restauration"', e)
  }
  render() {
    return this.state.broken ? this.props.fallback : this.props.children
  }
}

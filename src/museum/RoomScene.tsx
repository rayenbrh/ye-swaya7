// Inside a room. TrialRoom and MemoryRoom are the only two room components; rooms are data.
import { Component, lazy, Suspense, useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { isVisitRoom, kindOf, type MemoryId, type RoomId, type TrialId, type VisitRoom } from '../core/progress'
import type { RoomContext, TrialRoomModule } from '../core/roomContext'
import { rooms } from '../content/rooms'
import { centrepieces } from '../rooms/centrepieces'
import { Crescent, NeuronVault, Plaque, Spotlight, Bench, branchAccent, colors } from '../kit'
import { useMemoryLevel } from '../kit/hooks'
import { Curator } from './Curator'
import { PlaceholderMemoire, RoomShell, FUTURE_LOCAL_Z, PAST_LOCAL_Z } from '../rooms/memoires/RoomShell'
import { surface } from '../kit/three/surface'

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

const ROOM_RADIUS = 7

/** Shared shell of every trial room: vault, entrance, furniture, light. */
function Shell({ id, children }: { id: RoomId; children: ReactNode }) {
  const memory = useMemoryLevel(id)
  const room = rooms[id]
  const accent = branchAccent[room.branch]
  return (
    <group>
      <color attach="background" args={[colors.night]} />
      <ambientLight intensity={0.12 + 0.1 * memory} />
      <NeuronVault radius={ROOM_RADIUS} height={7.5} ribs={10} memory={memory} accent={accent} doorAt={0.25}>
        <Plaque position={[2.8, 1.5, 2.4]} rotation={[0, -0.6, 0]} title={room.title} text={[room.wing, room.year].filter(Boolean).join(' · ')} width={1} memory={memory} />
        <Bench position={[1.3, 0, 4.6]} rotation={[0, -0.25, 0]} memory={memory} />
      </NeuronVault>
      {children}
    </group>
  )
}

export function TrialRoom3D({ id, mod, ctx }: { id: TrialId; mod: TrialRoomModule | null; ctx: RoomContext }) {
  const Scene = mod?.Scene
  return (
    <Shell id={id}>
      <Crescent position={[0, 4.4, -ROOM_RADIUS + 0.5]} size={0.9} phase={ctx.unlock ? 0.5 : 0.18} glow={1} />
      {Scene && (
        <RoomBoundary resetKey={id} fallback={null}>
          <Scene ctx={ctx} />
        </RoomBoundary>
      )}
    </Shell>
  )
}

/** Lazy room sets (prompt B). Missing files fall back to the placeholder shell. */
const memoireLoaders: Partial<Record<VisitRoom, () => Promise<{ default: ComponentType<{ id: VisitRoom }> }>>> = {
  'futur-1': () => import('../rooms/memoires/VieConnectee'),
  'passe-2': () => import('../rooms/memoires/Sante'),
  'futur-2': () => import('../rooms/memoires/IaGenerative'),
  'passe-3': () => import('../rooms/memoires/Climat'),
  'passe-1': () => import('../rooms/memoires/HasardsHeureux'),
}

function CentrepiecePast({ id }: { id: VisitRoom }) {
  const memory = useMemoryLevel(id)
  const Piece = centrepieces[id]
  return (
    <group position={[0, 0, PAST_LOCAL_Z]}>
      <Piece memory={memory} />
    </group>
  )
}

function CentrepieceFuture({ id }: { id: VisitRoom }) {
  const memory = useMemoryLevel(id)
  return (
    <group position={[0, 0, FUTURE_LOCAL_Z]}>
      <mesh position={[0, 0.8, 0]} material={surface('plaster', { memory: memory < 1 ? 0.1 : 1 })}>
        <boxGeometry args={[1.4, 1.4, 1.4]} />
      </mesh>
    </group>
  )
}

function FallbackMemoire({ id }: { id: VisitRoom }) {
  return <RoomShell id={id} past={<CentrepiecePast id={id} />} future={<CentrepieceFuture id={id} />} />
}

function VisitMemory({ id }: { id: VisitRoom }) {
  const loader = memoireLoaders[id]
  if (!loader) return <FallbackMemoire id={id} />
  const Lazy = lazy(loader)
  return (
    <Suspense fallback={<FallbackMemoire id={id} />}>
      <RoomBoundary resetKey={id} fallback={<FallbackMemoire id={id} />}>
        <Lazy id={id} />
      </RoomBoundary>
    </Suspense>
  )
}

function OfficeFallback({ id }: { id: MemoryId }) {
  const memory = useMemoryLevel(id)
  const Piece = centrepieces[id]
  const room = rooms[id]
  return (
    <Shell id={id}>
      <Piece memory={memory} />
      <Spotlight position={[0, 6.2, 0.5]} target={[0, 1, 0]} intensity={20 + 30 * memory} angle={0.4} />
      <Plaque position={[0, 0.85, 1.6]} rotation={[-0.5, 0, 0]} title={room.title} text={room.subtitle} width={0.7} memory={memory} />
      <Curator at={[-2.4, 0, 2.4]} facing={0.5} always />
    </Shell>
  )
}

export function MemoryRoom3D({ id }: { id: MemoryId }) {
  if (isVisitRoom(id)) return <VisitMemory id={id} />
  return <OfficeFallback id={id} />
}

export { PlaceholderMemoire }

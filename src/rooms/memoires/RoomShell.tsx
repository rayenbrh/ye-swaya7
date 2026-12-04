// Shared set for the five visit rooms: long hall along −Z, past then synapse then 2046.
// Placed at ROOM_CENTER [0,0,−7]: local 0 = past centre (world −7), door at −6 (world −13), future at −13 (world −20).
import { useEffect, useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import { isVisitRoom, type MemoryId, type VisitRoom } from '../../core/progress'
import { rooms } from '../../content/rooms'
import { branchAccent, colors, Plaque, Bench, Spotlight } from '../../kit'
import { surface } from '../../kit/three/surface'
import { ContactShadow, LampPool, playCue } from '../../kit/three/light'
import { dendriteTubes, grow, mergeGrowths, Nerves, NerveAmbient, NerveLights, NerveNetwork, tubesGeometry } from '../../kit/three/nerve'
import { Curator } from '../../museum/Curator'
import { GlitchDoor, DOOR_LOCAL_Z } from './GlitchDoor'
import { TimeRail } from './TimeRail'
import { useRoomVisit, VisitProvider, type RoomObject } from './useRoomVisit'

/** Local z of the past centre (world −7). */
export const PAST_LOCAL_Z = 0
/** Local z of the future centre (world −20). */
export const FUTURE_LOCAL_Z = -13

let sharedNet: { net: NerveNetwork; geo: THREE.BufferGeometry } | null = null
function vaultGeo() {
  if (sharedNet) return sharedNet
  const left = grow({
    seed: 41,
    root: [-3.2, 0.2, 0],
    dir: [0.2, 1, -0.15],
    length: 5.5,
    radius: 0.16,
    depth: 4,
    angle: 0.5,
    lengthDecay: 0.72,
    curl: 0.2,
    bias: [0.2, 1, -0.3],
    biasStrength: 0.45,
    density: 5,
  })
  const right = grow({
    seed: 77,
    root: [3.2, 0.2, 0],
    dir: [-0.2, 1, -0.15],
    length: 5.5,
    radius: 0.16,
    depth: 4,
    angle: 0.5,
    lengthDecay: 0.72,
    curl: 0.2,
    bias: [-0.2, 1, -0.3],
    biasStrength: 0.45,
    density: 5,
  })
  const futL = grow({
    seed: 91,
    root: [-2.8, 0.2, FUTURE_LOCAL_Z],
    dir: [0.15, 1, 0.1],
    length: 4.2,
    radius: 0.12,
    depth: 3,
    angle: 0.45,
    lengthDecay: 0.75,
    curl: 0.18,
    bias: [0, 1, 0.2],
    biasStrength: 0.4,
    density: 4,
  })
  const futR = grow({
    seed: 103,
    root: [2.8, 0.2, FUTURE_LOCAL_Z],
    dir: [-0.15, 1, 0.1],
    length: 4.2,
    radius: 0.12,
    depth: 3,
    angle: 0.45,
    lengthDecay: 0.75,
    curl: 0.18,
    bias: [0, 1, 0.2],
    biasStrength: 0.4,
    density: 4,
  })
  const { branches, graph } = mergeGrowths([left, right, futL, futR])
  const net = new NerveNetwork(graph)
  const geo = tubesGeometry(dendriteTubes(branches, { spines: false, seed: 5 }), 0, 4)
  sharedNet = { net, geo }
  return sharedNet
}

export function RoomShell({
  id,
  objects = [],
  past,
  future,
  fragment,
  light = 'night',
  showRail = true,
}: {
  id: VisitRoom
  objects?: RoomObject[]
  past: ReactNode
  future: ReactNode
  fragment?: ReactNode
  light?: string
  showRail?: boolean
}) {
  const visit = useRoomVisit(id, objects)
  const room = rooms[id]
  const accent = branchAccent[room.branch]
  const { net, geo } = useMemo(() => vaultGeo(), [])
  const tips = useMemo(
    () => net.graph.nodes.map((_, i) => i).filter((i) => !net.graph.edges.some((e) => e.a === i)).slice(0, 6),
    [net],
  )

  useEffect(() => {
    playCue(light, 1.2)
  }, [light, id])

  const scrambled = visit.phase !== 'restored' && visit.phase !== 'past'

  return (
    <VisitProvider value={visit}>
      <group>
        <color attach="background" args={[colors.night]} />
        <ambientLight intensity={0.22 + 0.1 * visit.memory} />
        <hemisphereLight args={['#b8a890', '#1a1612', 0.35]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, PAST_LOCAL_Z]} material={surface('terrazzo')} receiveShadow>
          <planeGeometry args={[9, 14]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, FUTURE_LOCAL_Z]} material={surface('terrazzo', { memory: visit.futureMemory })} receiveShadow>
          <planeGeometry args={[9, 14]} />
        </mesh>
        {([-4.4, 4.4] as const).map((x) => (
          <mesh key={x} position={[x, 0.08, DOOR_LOCAL_Z]} material={surface('walnut', { tint: '#5a3a26' })}>
            <boxGeometry args={[0.08, 0.16, 26]} />
          </mesh>
        ))}
        <Nerves net={net} geometry={geo} castShadow living={{ museumLine: 2.2, bone: '#cdb9a6', plum: '#4a2433' }} />
        <NerveLights nets={[net]} intensity={2.2} distance={4} />
        <NerveAmbient net={net} sources={tips} min={5} max={9} />
        <LampPool position={[-0.4, 5.2, 1]} target={[0, 0.8, 0]} intensity={75} angle={0.55} castShadow radius={3.2} />
        <pointLight position={[0.5, 4.5, -2]} color={accent} intensity={6 + 8 * visit.memory} distance={14} decay={2} />
        {visit.phase === 'restored' && (
          <LampPool position={[0.2, 4.8, FUTURE_LOCAL_Z]} target={[0, 0.6, FUTURE_LOCAL_Z]} intensity={70} angle={0.5} castShadow radius={2.6} />
        )}
        <Plaque
          position={[3.2, 1.45, 3.2]}
          rotation={[0, -0.7, 0]}
          title={room.title}
          text={[room.wing, room.year].filter(Boolean).join(' · ')}
          width={1}
          memory={visit.memory}
        />
        {/* bench off the arrival axis so the hero stays clear */}
        <Bench position={[2.6, 0, 2.4]} rotation={[0, -0.5, 0]} memory={visit.memory} />
        <ContactShadow position={[2.6, 0, 2.4]} size={[1.9, 0.55]} opacity={0.55} />
        <Curator at={[-2.8, 0, 2.8]} facing={0.85} always />
        <Spotlight position={[0, 5.2, 0.4]} target={[0, 1.0, 0]} intensity={22 + 18 * visit.memory} angle={0.38} />
        <GlitchDoor phase={visit.phase} futureMemory={visit.futureMemory} />
        <group>{past}</group>
        <group visible={visit.phase !== 'past'}>
          <group position={[scrambled ? 0.15 : 0, scrambled ? 0.05 : 0, scrambled ? 0.2 : 0]}>{future}</group>
        </group>
        {visit.phase === 'restored' && fragment}
        {showRail && visit.phase === 'past' && <TimeRail room={id} year={visit.year} onYear={visit.setYear} />}
      </group>
    </VisitProvider>
  )
}

/** Placeholder set while a room file is still missing. */
export function PlaceholderMemoire({ id }: { id: MemoryId }) {
  if (!isVisitRoom(id)) return null
  return (
    <RoomShell
      id={id}
      past={
        <group position={[0, 0, PAST_LOCAL_Z]}>
          <mesh position={[0, 0.9, 0]} material={surface('plaster')}>
            <boxGeometry args={[0.8, 1.6, 0.8]} />
          </mesh>
        </group>
      }
      future={
        <group position={[0, 0, FUTURE_LOCAL_Z]}>
          <mesh position={[0, 0.7, 0]} material={surface('plaster', { memory: 0.1 })}>
            <boxGeometry args={[1.2, 1.2, 1.2]} />
          </mesh>
        </group>
      }
    />
  )
}

export type { VisitRoom, RoomObject }

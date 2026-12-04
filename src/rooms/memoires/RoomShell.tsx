// Shared set for the five visit rooms: long hall along −Z, past then synapse then 2046.
// Placed at ROOM_CENTER [0,0,−7]: local 0 = past centre (world −7), door at −6 (world −13), future at −13 (world −20).
import { useEffect, useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { isVisitRoom, type MemoryId, type VisitRoom } from '../../core/progress'
import { rooms } from '../../content/rooms'
import { Plaque } from '../../kit'
import { surface } from '../../kit/three/surface'
import { LampPool, playCue } from '../../kit/three/light'
import { dendriteTubes, grow, mergeGrowths, Nerves, NerveAmbient, NerveLights, NerveNetwork, tubesGeometry } from '../../kit/three/nerve'
import { Curator } from '../../museum/Curator'
import { GlitchDoor, DOOR_LOCAL_Z } from './GlitchDoor'
import { TimeRail } from './TimeRail'
import { useRoomVisit, VisitProvider, type RoomObject } from './useRoomVisit'

/** Local z of the past centre (world −7). */
export const PAST_LOCAL_Z = 0
/** Local z of the future centre (world −20). */
export const FUTURE_LOCAL_Z = -13

const STAGE_BLACK = '#020203'
let floorMat: THREE.MeshStandardMaterial | null = null
const stageFloor = () => (floorMat ??= new THREE.MeshStandardMaterial({ color: '#0b0a09', roughness: 0.55, metalness: 0.2 }))

let sharedNet:{ net: NerveNetwork; geo: THREE.BufferGeometry } | null = null
function vaultGeo() {
  if (sharedNet) return sharedNet
  const left = grow({
    seed: 41,
    root: [-4.6, 0.2, -1.5],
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
    root: [4.6, 0.2, -1.5],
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
  const { net, geo } = useMemo(() => vaultGeo(), [])
  const tips = useMemo(
    () => net.graph.nodes.map((_, i) => i).filter((i) => !net.graph.edges.some((e) => e.a === i)).slice(0, 6),
    [net],
  )

  // every visit room is a black stage; a cold-lit room (Santé) keeps its colour
  const cue = light === 'hall-grey' ? 'stage-cold' : 'stage'
  // the background goes on the scene itself (a <color attach> inside a group lands on the group)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const before = scene.background
    scene.background = new THREE.Color(STAGE_BLACK)
    return () => {
      scene.background = before
    }
  }, [scene])
  useEffect(() => {
    playCue(cue, 1.2)
  }, [cue, id])

  const scrambled = visit.phase !== 'restored' && visit.phase !== 'past'

  return (
    <VisitProvider value={visit}>
      <group>
        <ambientLight intensity={0.015 + 0.03 * visit.memory} />
        {/* polished black stone: it only shows the lights it reflects; the fog eats its edges */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, DOOR_LOCAL_Z]} material={stageFloor()} receiveShadow>
          <planeGeometry args={[40, 60]} />
        </mesh>
        <Nerves net={net} geometry={geo} castShadow living={{ museumLine: 2.2, bone: '#cdb9a6', plum: '#4a2433' }} />
        <NerveLights nets={[net]} intensity={1.1} distance={3.5} />
        <NerveAmbient net={net} sources={tips} min={2} max={5} />
        {visit.phase === 'restored' && (
          <LampPool position={[0.2, 4.8, FUTURE_LOCAL_Z]} target={[0, 0.6, FUTURE_LOCAL_Z]} intensity={55} angle={0.45} castShadow radius={2.4} />
        )}
        <Plaque
          position={[3.2, 1.45, 3.2]}
          rotation={[0, -0.7, 0]}
          title={room.title}
          text={[room.wing, room.year].filter(Boolean).join(' · ')}
          width={1}
          memory={visit.memory}
        />
        <Curator at={[-2.8, 0, 2.8]} facing={0.85} always />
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

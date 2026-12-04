// Room 3 · L’IA générative: one warm 20 W bulb vs a black power station in the fog.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { rooms, type MemoryRoom } from '../../content/rooms'
import type { VisitRoom } from '../../core/progress'
import { Pedestal, Plaque, Spotlight, pearlMaterial } from '../../kit'
import { LampPool } from '../../kit/three/light'
import { surface } from '../../kit/three/surface'
import { useCamera } from '../../museum/camera/store'
import { Exhibit } from './Exhibit'
import { FUTURE_LOCAL_Z, RoomShell } from './RoomShell'
import { type RoomObject } from './useRoomVisit'

/** three dim side exhibits; hero is the bulb at the centre */
const OBJECTS: RoomObject[] = [
  { id: 'imagenet', pos: [-2.4, 0.95, 0.8], label: 'ImageNet' },
  { id: 'annotateurs', pos: [2.3, 0.95, 0.4], label: 'Le bureau' },
  { id: 'vingt-watts', pos: [-2.0, 0.95, -2.4], label: 'Vingt watts' },
]

/** cooling tower: a simple lathe silhouette */
function towerGeo() {
  const pts = [
    new THREE.Vector2(0.35, 0),
    new THREE.Vector2(0.55, 0.2),
    new THREE.Vector2(0.48, 1.2),
    new THREE.Vector2(0.32, 2.4),
    new THREE.Vector2(0.38, 2.8),
    new THREE.Vector2(0.42, 2.9),
  ]
  return new THREE.LatheGeometry(pts, 20)
}

function PowerStation() {
  const tower = useMemo(() => towerGeo(), [])
  const mat = useMemo(() => surface('concrete', { tint: '#0c0c0e' }), [])
  return (
    <group position={[0, 0, -3.6]}>
      <mesh position={[0, 1.8, 0]} material={mat} castShadow>
        <boxGeometry args={[5.5, 3.6, 1.4]} />
      </mesh>
      <mesh position={[-1.6, 2.4, 0.9]} material={mat}>
        <boxGeometry args={[1.2, 4.8, 1.0]} />
      </mesh>
      <mesh position={[1.8, 2.1, 0.7]} material={mat}>
        <boxGeometry args={[1.0, 4.2, 0.9]} />
      </mesh>
      <mesh geometry={tower} position={[-2.6, 0, -0.6]} material={mat} />
      <mesh geometry={tower} position={[2.8, 0, -0.4]} scale={[0.9, 1.05, 0.9]} material={mat} />
      {/* cold rim — barely reads the silhouette */}
      <pointLight position={[0, 4.5, 2.2]} color="#6a88aa" intensity={4} distance={10} decay={2} />
      <pointLight position={[-3, 3, 1]} color="#4a6078" intensity={2} distance={6} decay={2} />
    </group>
  )
}

function BulbHero() {
  const bulb = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (bulb.current) (bulb.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.1 + Math.sin(clock.elapsedTime * 1.8) * 0.12
  })
  return (
    <group position={[0, 0, 0]}>
      <Pedestal height={0.85} />
      <mesh
        ref={bulb}
        position={[0, 1.08, 0]}
        onClick={() =>
          useCamera.getState().walkPose({ eye: [0, 1.5, -16.5], look: [0, 1.5, -20], lens: 35 }, { seconds: 2.4, ease: 'reveal' })
        }
      >
        <sphereGeometry args={[0.1, 18, 16]} />
        <meshStandardMaterial color="#ffe8a8" emissive="#ffb95a" emissiveIntensity={1.25} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.22, 0]} material={surface('brass')}>
        <cylinderGeometry args={[0.012, 0.02, 0.12, 8]} />
      </mesh>
      <Plaque position={[0, 1.45, 0.08]} title="20 W : un cerveau humain" width={0.7} />
      <pointLight position={[0, 1.15, 0.15]} color="#ffc090" intensity={3.5} distance={3.5} decay={2} />
      <LampPool position={[0.15, 3.4, 0.6]} target={[0, 1.05, 0]} intensity={70} angle={0.28} castShadow radius={1.4} />
      <Spotlight position={[0, 4.2, 0.8]} target={[0, 1.05, 0]} intensity={38} angle={0.25} />
      <PowerStation />
    </group>
  )
}

function Past() {
  const room = rooms['futur-2'] as MemoryRoom
  const byId = Object.fromEntries(room.archives.map((c) => [c.id, c]))
  return (
    <group>
      <BulbHero />
      <Pedestal position={[-2.4, 0, 0.8]} height={0.72} />
      <Exhibit cartel={byId.imagenet} position={OBJECTS[0].pos}>
        <mesh material={surface('paper')}>
          <boxGeometry args={[0.36, 0.45, 0.02]} />
        </mesh>
      </Exhibit>
      <Pedestal position={[2.3, 0, 0.4]} height={0.72} />
      <Exhibit cartel={byId.annotateurs} position={OBJECTS[1].pos}>
        <mesh material={pearlMaterial(1)}>
          <boxGeometry args={[0.16, 0.22, 0.02]} />
        </mesh>
      </Exhibit>
      <Pedestal position={[-2.0, 0, -2.4]} height={0.72} />
      <Exhibit cartel={byId['vingt-watts']} position={OBJECTS[2].pos}>
        <mesh material={surface('brass')}>
          <boxGeometry args={[0.32, 0.22, 0.03]} />
        </mesh>
      </Exhibit>
    </group>
  )
}

function Future() {
  const room = rooms['futur-2'] as MemoryRoom
  return (
    <group position={[0, 0, FUTURE_LOCAL_Z]}>
      <Pedestal position={[0, 0, 0]} height={0.8} />
      <mesh position={[0, 1.0, 0]}>
        <sphereGeometry args={[0.09, 14, 12]} />
        <meshStandardMaterial color="#ffe8a8" emissive="#ffb95a" emissiveIntensity={0.9} toneMapped={false} />
      </mesh>
      <LampPool position={[0.2, 3.0, 0.4]} target={[0, 0.95, 0]} intensity={45} angle={0.35} />
      <Exhibit cartel={room.futur[0]} position={[-1.8, 0.9, 0.6]}>
        <mesh material={surface('paper')}>
          <boxGeometry args={[0.28, 0.38, 0.02]} />
        </mesh>
      </Exhibit>
    </group>
  )
}

function MugFrag() {
  return (
    <group position={[-1.8, 0.95, FUTURE_LOCAL_Z + 1.0]}>
      <mesh material={surface('plaster', { tint: '#c9b8a0' })}>
        <cylinderGeometry args={[0.06, 0.055, 0.11, 12]} />
      </mesh>
    </group>
  )
}

export default function IaGenerative({ id }: { id: VisitRoom }) {
  return <RoomShell id={id} objects={OBJECTS} past={<Past />} future={<Future />} fragment={<MugFrag />} light="brain" />
}

/** local reply templates for the paper word box (RoomOverlay) */
export const IA_REPLIES: Record<string, string> = {
  demain: 'Demain est déjà écrit quelque part.',
  oui: 'Oui. Ensuite vient la question.',
  non: 'Non. Et pourtant ça continue.',
  humain: 'Vingt watts. C’est tout.',
}

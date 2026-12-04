// Room 3 · L’IA générative: words on a desk into a soft web; hero is the 20 W bulb.
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { rooms, type MemoryRoom } from '../../content/rooms'
import type { VisitRoom } from '../../core/progress'
import { Instanced, Pedestal, Plaque, Spotlight, pearlMaterial, amberMaterial } from '../../kit'
import { LampPool } from '../../kit/three/light'
import { surface } from '../../kit/three/surface'
import { useCamera } from '../../museum/camera/store'
import { Exhibit } from './Exhibit'
import { FUTURE_LOCAL_Z, RoomShell } from './RoomShell'
import { useVisit, type RoomObject } from './useRoomVisit'

const OBJECTS: RoomObject[] = [
  { id: 'imagenet', pos: [-2.3, 0.95, 0.6], label: 'ImageNet' },
  { id: 'annotateurs', pos: [2.1, 0.9, -0.6], label: 'Le bureau' },
  { id: 'mot', pos: [0, 1.0, -2.0], label: 'La machine' },
]

const REPLIES: Record<string, string> = {
  demain: 'Demain est déjà écrit quelque part.',
  oui: 'Oui. Ensuite vient la question.',
  non: 'Non. Et pourtant ça continue.',
  humain: 'Vingt watts. C’est tout.',
}

function WordFall({ year }: { year: number }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(0.28, 0.09), [])
  const mat = useMemo(() => pearlMaterial(1), [])
  const n = Math.min(20, 4 + Math.floor((year - 2006) * 0.9))
  const positions = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => {
        const col = i % 5
        const row = Math.floor(i / 5)
        return [-0.7 + col * 0.35, 0.9 + row * 0.02, -1.4 + row * 0.25] as [number, number, number]
      }),
    [],
  )
  return (
    <group>
      <mesh position={[0, 0.78, -1.2]} rotation={[-0.3, 0, 0]} material={surface('walnut', { tint: '#5a3a26', ao: true })} castShadow>
        <boxGeometry args={[2.2, 0.05, 1.2]} />
      </mesh>
      <mesh position={[0, 0.38, -0.9]} material={surface('walnut', { tint: '#4a3020' })}>
        <boxGeometry args={[2.0, 0.7, 0.6]} />
      </mesh>
      <Instanced geometry={geo} material={mat} positions={positions.slice(0, n)} />
      <mesh position={[0, 1.3, -1.8]}>
        <sphereGeometry args={[0.45, 20, 16]} />
        <meshStandardMaterial color="#2a1830" emissive="#c9b8f0" emissiveIntensity={0.18 + (year - 2006) * 0.02} roughness={0.5} transparent opacity={0.5} />
      </mesh>
    </group>
  )
}

function WordBox() {
  const { recordChoice } = useVisit()
  const [out, setOut] = useState('')
  return (
    <Html position={[0, 0.5, 0.15]} center style={{ width: '11rem' }}>
      <form
        className="paper"
        style={{ padding: '0.45rem 0.6rem', background: '#0c0e12ee' }}
        onSubmit={(e) => {
          e.preventDefault()
          const fd = new FormData(e.currentTarget)
          const w = String(fd.get('w') || '').trim().toLowerCase().slice(0, 24)
          if (!w) return
          recordChoice(w)
          setOut(REPLIES[w] ?? `« ${w} » : une phrase locale, rien de plus.`)
        }}
      >
        <label htmlFor="ia-word" style={{ color: '#e2c28a', fontSize: '0.75rem' }}>
          Un mot
        </label>
        <input id="ia-word" name="w" maxLength={24} style={{ width: '100%', marginTop: 4 }} />
        {out && <p style={{ color: '#fff3dc', fontSize: '0.8rem' }}>{out}</p>}
      </form>
    </Html>
  )
}

function Bulb20W() {
  const bulb = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (bulb.current) (bulb.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.15 + Math.sin(clock.elapsedTime * 2) * 0.12
  })
  return (
    <group position={[0, 0.85, 1.4]}>
      <Pedestal height={0.5} />
      <mesh
        ref={bulb}
        position={[0, 0.68, 0]}
        onClick={() =>
          useCamera.getState().walkPose({ eye: [0, 1.5, -16.5], look: [0, 1.6, -20], lens: 35 }, { seconds: 2.5, ease: 'reveal' })
        }
      >
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshStandardMaterial color="#ffe8a8" emissive="#ffb95a" emissiveIntensity={1.3} toneMapped={false} />
      </mesh>
      <Plaque position={[0, 1.15, 0.05]} title="20 W : un cerveau humain" width={0.65} />
      <LampPool position={[0.2, 2.8, 0.4]} target={[0, 0.9, 0]} intensity={95} angle={0.32} castShadow radius={1.6} />
      <Spotlight position={[0, 3.5, 0.5]} target={[0, 0.9, 0]} intensity={50} angle={0.28} />
      {/* dark power station silhouette in the back, not a plastic slab */}
      <mesh position={[0, 1.4, -2.8]} material={surface('concrete', { tint: '#1a1a1c' })}>
        <boxGeometry args={[3.6, 2.4, 0.5]} />
      </mesh>
      {[-1.1, 0, 1.1].map((x) => (
        <mesh key={x} position={[x, 2.7, -2.8]} material={surface('concrete', { tint: '#121214' })}>
          <cylinderGeometry args={[0.12, 0.16, 0.9, 8]} />
        </mesh>
      ))}
    </group>
  )
}

function Past() {
  const { year } = useVisit()
  const room = rooms['futur-2'] as MemoryRoom
  const byId = Object.fromEntries(room.archives.map((c) => [c.id, c]))
  return (
    <group>
      <WordFall year={year} />
      <Pedestal position={[-2.3, 0, 0.6]} height={0.72} />
      <Exhibit cartel={byId.imagenet} position={OBJECTS[0].pos}>
        <mesh material={surface('paper')}>
          <boxGeometry args={[0.42, 0.5, 0.02]} />
        </mesh>
      </Exhibit>
      <group position={[OBJECTS[1].pos[0], 0, OBJECTS[1].pos[2]]}>
        <mesh position={[0, 0.7, 0]} material={surface('walnut', { tint: '#5a3a26' })}>
          <boxGeometry args={[0.7, 0.05, 0.45]} />
        </mesh>
        {([-0.28, 0.28] as const).map((x) =>
          ([-0.15, 0.15] as const).map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.35, z]} material={surface('walnut', { tint: '#4a3020' })}>
              <boxGeometry args={[0.05, 0.7, 0.05]} />
            </mesh>
          )),
        )}
        <Exhibit cartel={byId.annotateurs} position={[0, 0.9, 0]}>
          <mesh material={pearlMaterial(1)}>
            <boxGeometry args={[0.18, 0.24, 0.02]} />
          </mesh>
        </Exhibit>
      </group>
      <group position={OBJECTS[2].pos}>
        <Pedestal height={0.65} />
        <WordBox />
      </group>
    </group>
  )
}

function Future() {
  const room = rooms['futur-2'] as MemoryRoom
  const drawerGeo = useMemo(() => new THREE.BoxGeometry(0.34, 0.28, 0.3), [])
  const drawers = useMemo(
    () => Array.from({ length: 18 }, (_, i) => [((i % 6) - 2.5) * 0.4, 0.5 + Math.floor(i / 6) * 0.35, -2.2] as [number, number, number]),
    [],
  )
  return (
    <group position={[0, 0, FUTURE_LOCAL_Z]}>
      <mesh position={[0, 1.2, -2.4]} material={surface('walnut', { tint: '#3a2618' })}>
        <boxGeometry args={[2.8, 1.9, 0.14]} />
      </mesh>
      <Instanced geometry={drawerGeo} material={surface('walnut', { tint: '#5a3a26' })} positions={drawers} />
      <mesh position={[1.6, 0.85, 0.4]} material={surface('brass')}>
        <cylinderGeometry args={[0.035, 0.035, 1.8, 8]} />
      </mesh>
      <mesh position={[1.6, 0.3, 1.1]} material={amberMaterial(0.55)}>
        <boxGeometry args={[0.4, 0.28, 0.4]} />
      </mesh>
      <Bulb20W />
      <Exhibit cartel={room.futur[0]} position={[-1.6, 0.9, 0.6]}>
        <mesh material={surface('paper')}>
          <boxGeometry args={[0.3, 0.4, 0.02]} />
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

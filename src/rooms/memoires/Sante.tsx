// Room 2 · La Santé: street windows go dark in 2020, then one lab lamp multiplies; brass lever aside.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { rooms, type MemoryRoom } from '../../content/rooms'
import type { VisitRoom } from '../../core/progress'
import { Instanced, Pedestal, Plaque, Spotlight, amberMaterial } from '../../kit'
import { LampPool } from '../../kit/three/light'
import { surface } from '../../kit/three/surface'
import { Exhibit } from './Exhibit'
import { FUTURE_LOCAL_Z, RoomShell } from './RoomShell'
import { useVisit, type RoomObject } from './useRoomVisit'

const OBJECTS: RoomObject[] = [
  { id: 'kariko', pos: [-2.4, 0.95, 1.0], label: 'Le carnet' },
  { id: 'genome', pos: [2.3, 0.95, 0.6], label: 'Le génome' },
  { id: 'biontech', pos: [-2.0, 0.95, -2.2], label: 'Le flacon' },
]

/** street of windows + walking shadows; dark in 2020, then lab lamps multiply */
function StreetHero({ year }: { year: number }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(0.26, 0.38), [])
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#10100e', emissive: '#ffcf8a', emissiveIntensity: 0.4, toneMapped: false }),
    [],
  )
  const positions = useMemo(() => {
    const out: [number, number, number][] = []
    for (let i = 0; i < 18; i++) out.push([-2.4 + (i % 6) * 0.95, 0.9 + Math.floor(i / 6) * 0.8, -3.0])
    return out
  }, [])
  const dark = year >= 2020 && year < 2021
  const labs = year >= 2021
  useFrame(() => {
    mat.emissiveIntensity = dark ? 0.01 : labs ? 0.55 : 0.32
    mat.emissive.set(labs ? '#a8c8ff' : '#ffcf8a')
  })
  const lampN = labs ? Math.min(8, 1 + Math.floor((year - 2021) * 2)) : year < 2020 ? 0 : 0
  return (
    <group>
      {/* a street facade at night: the windows sit in a dark wall, back in the fog */}
      <mesh position={[0, 1.55, -3.1]} material={surface('concrete', { tint: '#1a1917' })}>
        <boxGeometry args={[6.4, 3.3, 0.16]} />
      </mesh>
      <Instanced geometry={geo} material={mat} positions={positions} />
      {/* walking shadows before 2020 */}
      {year < 2020 &&
        [0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[-1.4 + i * 0.9, 0.45, 0.55]} material={surface('walnut', { tint: '#0a0806' })} rotation={[0, 0.08 * i, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 0.9, 8]} />
          </mesh>
        ))}
      {/* one lab lamp, then more after 2021 */}
      {(dark || labs) && (
        <group position={[0, 2.2, 0.4]}>
          <mesh material={surface('brass')}>
            <cylinderGeometry args={[0.03, 0.05, 0.35, 10]} />
          </mesh>
          <mesh position={[0, -0.22, 0.05]} rotation={[0.4, 0, 0]} material={surface('brass')}>
            <coneGeometry args={[0.14, 0.16, 14, 1, true]} />
          </mesh>
          <pointLight position={[0, -0.3, 0.15]} color="#a8c8ff" intensity={dark ? 8 : 14} distance={5} decay={2} />
        </group>
      )}
      {labs &&
        Array.from({ length: lampN }, (_, i) => {
          const a = ((i + 1) / (lampN + 1)) * Math.PI - Math.PI / 2
          return (
            <pointLight key={i} position={[Math.sin(a) * 1.6, 2.0, 0.3 + Math.cos(a) * 0.4]} color="#a8c8ff" intensity={5} distance={3.5} decay={2} />
          )
        })}
      <LampPool position={[0, 3.6, 1.2]} target={[0, 1.2, 0]} intensity={dark ? 25 : labs ? 55 : 70} angle={0.4} castShadow radius={2} />
      <Spotlight position={[0, 4.2, 1.5]} target={[0, 1.1, 0]} intensity={30} angle={0.35} color={labs || dark ? '#c8d8ff' : '#ffd9a8'} />
      {/* brass days on the floor */}
      {[7, 14, 21, 30].map((d, i) => (
        <mesh key={d} position={[-1.35 + i * 0.9, 0.02, 1.1]} rotation={[-Math.PI / 2, 0, 0]} material={surface('brass')}>
          <circleGeometry args={[0.14, 18]} />
        </mesh>
      ))}
    </group>
  )
}

function Lever() {
  const [held, setHeld] = useState(false)
  const pts = useMemo(() => {
    const a: [number, number, number][] = []
    for (let i = 0; i < 50; i++) a.push([(Math.random() - 0.5) * 3.5, 0.03, (Math.random() - 0.5) * 3.5])
    return a
  }, [])
  const geo = useMemo(() => new THREE.SphereGeometry(0.03, 6, 6), [])
  return (
    <group position={[2.2, 0, -1.6]}>
      <Pedestal height={0.7} />
      <mesh
        position={[0, 0.95, 0]}
        material={surface('brass')}
        rotation={[held ? 0.55 : 0, 0, 0]}
        onPointerDown={() => setHeld(true)}
        onPointerUp={() => setHeld(false)}
        onPointerLeave={() => setHeld(false)}
      >
        <boxGeometry args={[0.06, 0.36, 0.06]} />
      </mesh>
      <Plaque position={[0, 1.35, 0.05]} title="Et si on l’avait vu 30 jours plus tard ?" width={0.65} />
      {held && <Instanced geometry={geo} material={surface('concrete', { tint: '#5a5854' })} positions={pts} />}
    </group>
  )
}

function Past() {
  const { year } = useVisit()
  const room = rooms['passe-2'] as MemoryRoom
  const byId = Object.fromEntries(room.archives.map((c) => [c.id, c]))
  return (
    <group>
      <StreetHero year={year} />
      <Lever />
      <Pedestal position={[-2.4, 0, 1.0]} height={0.72} />
      <Exhibit cartel={byId.kariko} position={OBJECTS[0].pos}>
        <mesh material={surface('paper')}>
          <boxGeometry args={[0.18, 0.26, 0.03]} />
        </mesh>
      </Exhibit>
      <Pedestal position={[2.3, 0, 0.6]} height={0.72} />
      <Exhibit cartel={byId.genome} position={OBJECTS[1].pos}>
        <mesh material={surface('paper', { tint: '#e8e4d8' })}>
          <boxGeometry args={[0.36, 0.46, 0.02]} />
        </mesh>
      </Exhibit>
      <Pedestal position={[-2.0, 0, -2.2]} height={0.72} />
      <Exhibit cartel={byId.biontech} position={OBJECTS[2].pos}>
        <mesh material={amberMaterial(0.55)}>
          <cylinderGeometry args={[0.032, 0.032, 0.13, 12]} />
        </mesh>
      </Exhibit>
    </group>
  )
}

function Future() {
  const room = rooms['passe-2'] as MemoryRoom
  const birds = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (birds.current) birds.current.position.x = Math.sin(clock.elapsedTime * 0.3) * 0.5
  })
  return (
    <group position={[0, 0, FUTURE_LOCAL_Z]}>
      <mesh position={[0, 1.5, -2.8]} material={surface('plaster', { tint: '#e8e4dc' })}>
        <boxGeometry args={[4.5, 2.8, 0.08]} />
      </mesh>
      <directionalLight position={[2, 5, 2]} intensity={0.9} color="#fff6e8" />
      <group ref={birds} position={[0, 2.8, -2]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[i * 0.3 - 0.3, Math.sin(i) * 0.12, 0]} material={surface('walnut', { tint: '#2a2218' })}>
            <sphereGeometry args={[0.04, 6, 6]} />
          </mesh>
        ))}
      </group>
      <Plaque position={[-1.2, 1.4, -2.7]} title="2041" width={0.3} />
      <Plaque position={[1.1, 1.4, -2.7]} title="LE MONDE CONFINÉ" width={0.55} />
      <Spotlight position={[0, 4.0, 1]} target={[0, 1, 0]} intensity={28} angle={0.45} color="#fff6e8" />
      <Exhibit cartel={room.futur[4]} position={[0, 0.9, 0.8]}>
        <mesh material={surface('paper')}>
          <boxGeometry args={[0.32, 0.4, 0.02]} />
        </mesh>
      </Exhibit>
    </group>
  )
}

function CardFrag() {
  return (
    <group position={[-1.8, 0.95, FUTURE_LOCAL_Z + 0.5]}>
      <mesh material={surface('paper', { tint: '#e8f0e4' })} rotation={[0.1, 0.25, 0]}>
        <boxGeometry args={[0.28, 0.18, 0.01]} />
      </mesh>
    </group>
  )
}

export default function Sante({ id }: { id: VisitRoom }) {
  return <RoomShell id={id} objects={OBJECTS} past={<Past />} future={<Future />} fragment={<CardFrag />} light="hall-grey" />
}

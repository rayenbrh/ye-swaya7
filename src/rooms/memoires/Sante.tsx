// Room 2 · La Santé: street windows dim in 2020; hero is the empty white room + brass lever.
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
  { id: 'kariko', pos: [-2.3, 0.95, 0.8], label: 'Le carnet' },
  { id: 'genome', pos: [2.1, 0.95, -0.4], label: 'Le génome' },
  { id: 'biontech', pos: [-1.8, 0.95, -2.6], label: 'Le flacon' },
]

function Street({ year }: { year: number }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(0.28, 0.4), [])
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#141210', emissive: '#ffcf8a', emissiveIntensity: 0.35, toneMapped: false }),
    [],
  )
  const positions = useMemo(() => {
    const out: [number, number, number][] = []
    for (let i = 0; i < 15; i++) out.push([-2.0 + (i % 5) * 1.0, 1.1 + Math.floor(i / 5) * 0.7, -4.4])
    return out
  }, [])
  useFrame(() => {
    const dark = year >= 2020 && year < 2021
    const labs = year >= 2021
    mat.emissiveIntensity = dark ? 0.02 : labs ? 0.85 : 0.4
    mat.emissive = new THREE.Color(labs ? '#a8c8ff' : '#ffcf8a')
  })
  return (
    <group>
      <Instanced geometry={geo} material={mat} positions={positions} />
      {[7, 14, 21, 30].map((d, i) => (
        <mesh key={d} position={[-1.5 + i * 1.0, 0.02, -1.0]} rotation={[-Math.PI / 2, 0, 0]} material={surface('brass')}>
          <circleGeometry args={[0.16, 20]} />
        </mesh>
      ))}
    </group>
  )
}

function Lever() {
  const [held, setHeld] = useState(false)
  const pts = useMemo(() => {
    const a: [number, number, number][] = []
    for (let i = 0; i < 60; i++) a.push([(Math.random() - 0.5) * 4, 0.03, (Math.random() - 0.5) * 4])
    return a
  }, [])
  const geo = useMemo(() => new THREE.SphereGeometry(0.035, 6, 6), [])
  return (
    <group position={[2.0, 0.85, 1.0]}>
      <mesh position={[0, 0.02, 0]} material={surface('walnut', { tint: '#4a3020' })}>
        <boxGeometry args={[0.32, 0.05, 0.32]} />
      </mesh>
      <mesh
        position={[0, 0.28, 0]}
        material={surface('brass')}
        rotation={[held ? 0.55 : 0, 0, 0]}
        onPointerDown={() => setHeld(true)}
        onPointerUp={() => setHeld(false)}
        onPointerLeave={() => setHeld(false)}
      >
        <boxGeometry args={[0.07, 0.4, 0.07]} />
      </mesh>
      <Plaque position={[0, 0.75, 0.05]} title="Et si on l’avait vu 30 jours plus tard ?" width={0.7} />
      {held && <Instanced geometry={geo} material={surface('concrete', { tint: '#6a6862' })} positions={pts} />}
    </group>
  )
}

function Past() {
  const { year } = useVisit()
  const room = rooms['passe-2'] as MemoryRoom
  const byId = Object.fromEntries(room.archives.map((c) => [c.id, c]))
  return (
    <group>
      <Street year={year} />
      <LampPool position={[0, 3.8, 0.5]} target={[0, 0.9, -1]} intensity={40} angle={0.4} />
      <Pedestal position={[-2.3, 0, 0.8]} height={0.72} />
      <Exhibit cartel={byId.kariko} position={OBJECTS[0].pos}>
        <mesh material={surface('paper')}>
          <boxGeometry args={[0.2, 0.28, 0.04]} />
        </mesh>
      </Exhibit>
      <Pedestal position={[2.1, 0, -0.4]} height={0.72} />
      <Exhibit cartel={byId.genome} position={OBJECTS[1].pos}>
        <mesh material={surface('paper', { tint: '#e8e4d8' })}>
          <boxGeometry args={[0.4, 0.5, 0.02]} />
        </mesh>
      </Exhibit>
      <Pedestal position={[-1.8, 0, -2.6]} height={0.72} />
      <Exhibit cartel={byId.biontech} position={OBJECTS[2].pos}>
        <mesh material={amberMaterial(0.55)}>
          <cylinderGeometry args={[0.035, 0.035, 0.14, 12]} />
        </mesh>
      </Exhibit>
    </group>
  )
}

function Future() {
  const room = rooms['passe-2'] as MemoryRoom
  const birds = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (birds.current) birds.current.position.x = Math.sin(clock.elapsedTime * 0.3) * 0.6
  })
  return (
    <group position={[0, 0, FUTURE_LOCAL_Z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={surface('plaster', { tint: '#f2f0ea' })} receiveShadow>
        <planeGeometry args={[8, 10]} />
      </mesh>
      <mesh position={[0, 1.6, -3.4]} material={surface('plaster', { tint: '#e8e4dc' })}>
        <boxGeometry args={[5.2, 3.0, 0.1]} />
      </mesh>
      <directionalLight position={[2, 6, 3]} intensity={1.4} color="#fff6e8" />
      <ambientLight intensity={0.45} />
      <group ref={birds} position={[0, 3.0, -2]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[i * 0.35 - 0.35, Math.sin(i) * 0.15, 0]} material={surface('walnut', { tint: '#2a2218' })}>
            <sphereGeometry args={[0.045, 6, 6]} />
          </mesh>
        ))}
      </group>
      <mesh position={[-1.4, 1.35, -3.32]} material={surface('walnut')}>
        <boxGeometry args={[0.45, 0.6, 0.04]} />
      </mesh>
      <Plaque position={[-1.4, 1.35, -3.25]} title="2041" width={0.35} />
      <mesh position={[1.2, 1.45, -3.32]} material={surface('paper')}>
        <planeGeometry args={[0.65, 0.8]} />
      </mesh>
      <Plaque position={[1.2, 0.9, -3.2]} title="LE MONDE CONFINÉ" width={0.55} />
      <Spotlight position={[0, 4.5, 1]} target={[0, 1, 0]} intensity={35} angle={0.5} color="#fff6e8" />
      <Lever />
      <Exhibit cartel={room.futur[4]} position={[0, 0.9, 1.0]}>
        <mesh material={surface('paper')}>
          <boxGeometry args={[0.35, 0.45, 0.02]} />
        </mesh>
      </Exhibit>
    </group>
  )
}

function CardFrag() {
  return (
    <group position={[-2.0, 0.95, FUTURE_LOCAL_Z + 0.6]}>
      <mesh material={surface('paper', { tint: '#e8f0e4' })} rotation={[0.1, 0.3, 0]}>
        <boxGeometry args={[0.32, 0.2, 0.01]} />
      </mesh>
    </group>
  )
}

export default function Sante({ id }: { id: VisitRoom }) {
  return <RoomShell id={id} objects={OBJECTS} past={<Past />} future={<Future />} fragment={<CardFrag />} light="hall-grey" />
}

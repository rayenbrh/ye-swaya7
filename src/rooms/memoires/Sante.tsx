// Room 2 · La Santé (passe-2): lit windows, then the empty white room of 2041.
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { rooms, type MemoryRoom } from '../../content/rooms'
import type { VisitRoom } from '../../core/progress'
import { Instanced, Pedestal, darkMaterial, amberMaterial } from '../../kit'
import { surface } from '../../kit/three/surface'
import { Exhibit } from './Exhibit'
import { FUTURE_LOCAL_Z, RoomShell } from './RoomShell'
import { useVisit, type RoomObject } from './useRoomVisit'

const OBJECTS: RoomObject[] = [
  { id: 'kariko', pos: [-2.2, 1.0, 1.2], label: 'Le carnet' },
  { id: 'genome', pos: [2.0, 1.0, -0.2], label: 'Le génome' },
  { id: 'biontech', pos: [-1.6, 1.0, -2.8], label: 'Le flacon' },
  { id: 'rue', pos: [1.8, 1.0, -4.0], label: 'La rue' },
]

function Street({ year }: { year: number }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(0.35, 0.55), [])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1a1814', emissive: '#ffcf8a', emissiveIntensity: 0.4, toneMapped: false }), [])
  const positions = useMemo(() => {
    const out: [number, number, number][] = []
    // three storeys of windows on a facade — no free-floating panes
    for (let i = 0; i < 18; i++) {
      const col = i % 6
      const row = Math.floor(i / 6)
      out.push([-2.25 + col * 0.9, 1.05 + row * 0.85, -4.52])
    }
    return out
  }, [])
  useFrame(() => {
    const dark = year >= 2020 && year < 2021
    const labs = year >= 2021
    mat.emissiveIntensity = dark ? 0.02 : labs ? 0.9 : 0.45
    mat.emissive = new THREE.Color(labs ? '#a8c8ff' : '#ffcf8a')
  })
  const shadows = year < 2020
  return (
    <group>
      <mesh position={[0, 2.0, -4.62]} material={surface('plaster', { tint: '#4a453c' })} receiveShadow>
        <boxGeometry args={[6.2, 3.6, 0.16]} />
      </mesh>
      <Instanced geometry={geo} material={mat} positions={positions} />
      {shadows &&
        [0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[-1.5 + i * 1.0, 0.55, -3.4]} material={darkMaterial()} rotation={[0, 0.05 * i, 0]}>
            <cylinderGeometry args={[0.1, 0.12, 0.7, 8]} />
          </mesh>
        ))}
      {[7, 14, 21, 30].map((d, i) => (
        <mesh key={d} position={[-1.5 + i * 1.0, 0.02, -1.2]} rotation={[-Math.PI / 2, 0, 0]} material={surface('brass')}>
          <circleGeometry args={[0.18, 24]} />
        </mesh>
      ))}
      <pointLight position={[0, 2.2, -3.6]} color="#ffcf8a" intensity={5} distance={7} decay={2} />
    </group>
  )
}

function Lever() {
  const [held, setHeld] = useState(false)
  const pts = useMemo(() => {
    const a: [number, number, number][] = []
    for (let i = 0; i < 80; i++) a.push([(Math.random() - 0.5) * 5, 0.03, (Math.random() - 0.5) * 5])
    return a
  }, [])
  const geo = useMemo(() => new THREE.SphereGeometry(0.04, 6, 6), [])
  // local to Future group — do not add FUTURE_LOCAL_Z again
  return (
    <group position={[2.2, 0.85, 1.2]}>
      <mesh position={[0, 0.02, 0]} material={surface('walnut', { tint: '#4a3020' })}>
        <boxGeometry args={[0.35, 0.06, 0.35]} />
      </mesh>
      <mesh
        position={[0, 0.28, 0]}
        material={surface('brass')}
        rotation={[held ? 0.6 : 0, 0, 0]}
        onPointerDown={() => setHeld(true)}
        onPointerUp={() => setHeld(false)}
        onPointerLeave={() => setHeld(false)}
      >
        <boxGeometry args={[0.08, 0.45, 0.08]} />
      </mesh>
      <Html position={[0, 0.7, 0]} center style={{ color: '#e2c28a', fontSize: '0.75rem', width: '10rem', textAlign: 'center', textShadow: '0 1px 4px #000' }}>
        Et si on l’avait vu 30 jours plus tard ?
      </Html>
      {held && <Instanced geometry={geo} material={darkMaterial()} positions={pts} />}
    </group>
  )
}

function Past() {
  const { year } = useVisit()
  const room = rooms['passe-2'] as MemoryRoom
  const byId = Object.fromEntries(room.archives.map((c) => [c.id, c]))
  return (
    <group>
      <hemisphereLight args={['#a8c0d8', '#1a1410', 0.4]} />
      <Street year={year} />
      <Pedestal position={[OBJECTS[0].pos[0], 0, OBJECTS[0].pos[2]]} height={0.78} />
      <Exhibit cartel={byId.kariko} position={[OBJECTS[0].pos[0], 0.95, OBJECTS[0].pos[2]]}>
        <mesh material={surface('paper')}><boxGeometry args={[0.22, 0.3, 0.04]} /></mesh>
      </Exhibit>
      {/* genome sheet on a stand — was a floating pearl plane */}
      <Pedestal position={[OBJECTS[1].pos[0], 0, OBJECTS[1].pos[2]]} height={0.78} />
      <Exhibit cartel={byId.genome} position={[OBJECTS[1].pos[0], 0.95, OBJECTS[1].pos[2]]}>
        <mesh material={surface('paper', { tint: '#e8e4d8' })} rotation={[-0.15, 0.1, 0]}>
          <boxGeometry args={[0.42, 0.55, 0.02]} />
        </mesh>
      </Exhibit>
      <Pedestal position={[OBJECTS[2].pos[0], 0, OBJECTS[2].pos[2]]} height={0.78} />
      <Exhibit cartel={byId.biontech} position={[OBJECTS[2].pos[0], 0.95, OBJECTS[2].pos[2]]}>
        <mesh material={amberMaterial(0.5)}><cylinderGeometry args={[0.04, 0.04, 0.16, 12]} /></mesh>
      </Exhibit>
      <mesh position={[OBJECTS[3].pos[0], 1.0, OBJECTS[3].pos[2]]} material={surface('brass')}>
        <boxGeometry args={[0.5, 0.7, 0.04]} />
      </mesh>
      <Html position={[OBJECTS[3].pos[0], 1.0, OBJECTS[3].pos[2] + 0.04]} center style={{ color: '#1a1a1a', fontSize: '0.7rem', fontWeight: 700 }}>
        RUE VIDE
      </Html>
      {year >= 2020 && year < 2022 && (
        <pointLight position={[0, 2.2, -1]} color="#a8c8ff" intensity={12} distance={8} />
      )}
    </group>
  )
}

function Future() {
  const room = rooms['passe-2'] as MemoryRoom
  const birds = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (birds.current) birds.current.position.x = Math.sin(clock.elapsedTime * 0.3) * 0.8
  })
  return (
    <group position={[0, 0, FUTURE_LOCAL_Z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={surface('plaster', { tint: '#f2f0ea' })} receiveShadow>
        <planeGeometry args={[8, 10]} />
      </mesh>
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 6, 3]} intensity={1.2} color="#fff6e8" />
      <group ref={birds} position={[0, 3.2, -2]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[i * 0.4 - 0.4, Math.sin(i) * 0.2, 0]} material={darkMaterial()}>
            <sphereGeometry args={[0.05, 6, 6]} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 1.6, -3.4]} material={surface('plaster', { tint: '#e8e4dc' })}>
        <boxGeometry args={[5.5, 3.0, 0.12]} />
      </mesh>
      <mesh position={[-1.5, 1.4, -3.32]} material={surface('walnut')}>
        <boxGeometry args={[0.5, 0.7, 0.04]} />
      </mesh>
      <Html position={[-1.5, 1.4, -3.25]} center style={{ color: '#333', fontSize: '0.85rem' }}>
        2041
      </Html>
      <mesh position={[1.2, 1.5, -3.32]} material={surface('paper')}>
        <planeGeometry args={[0.7, 0.9]} />
      </mesh>
      <Html position={[1.2, 1.5, -3.25]} center style={{ color: '#222', fontSize: '0.7rem', textAlign: 'center', width: '6rem' }}>
        LE MONDE CONFINÉ
      </Html>
      <Exhibit cartel={room.futur[4]} position={[0, 0.9, 1.2]}>
        <mesh material={surface('paper')}><boxGeometry args={[0.4, 0.5, 0.02]} /></mesh>
      </Exhibit>
      <Lever />
      <Pedestal position={[0, 0, -0.5]} height={0.01} />
    </group>
  )
}

function CardFrag() {
  return (
    <group position={[-2.2, 0.95, FUTURE_LOCAL_Z + 0.8]}>
      <mesh material={surface('paper', { tint: '#e8f0e4' })} rotation={[0.1, 0.3, 0]}>
        <boxGeometry args={[0.35, 0.22, 0.01]} />
      </mesh>
    </group>
  )
}

export default function Sante({ id }: { id: VisitRoom }) {
  return <RoomShell id={id} objects={OBJECTS} past={<Past />} future={<Future />} fragment={<CardFrag />} light="hall-grey" showRail />
}

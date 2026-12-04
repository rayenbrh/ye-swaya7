// Room 4 · Le Climat: basin with rising water; hero is the empty chair for 2100.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { rooms, type MemoryRoom } from '../../content/rooms'
import type { VisitRoom } from '../../core/progress'
import { Instanced, Pedestal, Plaque, Spotlight, Bench, amberMaterial } from '../../kit'
import { LampPool } from '../../kit/three/light'
import { surface } from '../../kit/three/surface'
import { useCamera } from '../../museum/camera/store'
import { Exhibit } from './Exhibit'
import { FUTURE_LOCAL_Z, RoomShell } from './RoomShell'
import { useVisit, type RoomObject } from './useRoomVisit'

const OBJECTS: RoomObject[] = [
  { id: 'de-brum', pos: [-2.2, 0.9, 0.5], label: 'Tony de Brum' },
  { id: 'accord', pos: [2.0, 0.9, -0.8], label: 'Le stylo' },
  { id: 'retrait', pos: [-1.6, 0.9, -2.6], label: 'Le graphique' },
]

function Basin({ year }: { year: number }) {
  const waterY = 0.08 + Math.max(0, (year - 2006) / 20) * 0.32
  const desks = year >= 2015
  const deskGeo = useMemo(() => new THREE.BoxGeometry(0.2, 0.04, 0.14), [])
  const waterMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#3a6a88', transparent: true, opacity: 0.7, roughness: 0.2, transmission: 0.3, thickness: 0.15 }),
    [],
  )
  const positions = useMemo(() => {
    const out: [number, number, number][] = []
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2
      out.push([Math.cos(a) * 2.0, 0.22, Math.sin(a) * 2.0])
    }
    return out
  }, [])
  return (
    <group position={[0, 0, -1.0]}>
      <mesh material={surface('concrete', { tint: '#2a2824' })} receiveShadow castShadow>
        <cylinderGeometry args={[2.1, 2.25, 0.38, 40]} />
      </mesh>
      <mesh position={[0, waterY, 0]} material={waterMat} receiveShadow>
        <cylinderGeometry args={[1.95, 1.95, 0.08, 40]} />
      </mesh>
      {/* atolls in the basin — low sand discs, not floating boxes */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.4) * 0.65, waterY + 0.03, Math.sin(i * 1.4) * 0.65]} material={surface('concrete', { tint: '#8a7a5a' })}>
          <cylinderGeometry args={[0.14, 0.18, 0.06, 10]} />
        </mesh>
      ))}
      {desks && <Instanced geometry={deskGeo} material={surface('walnut', { tint: '#5a3a26' })} positions={positions} />}
      <LampPool position={[0, 3.2, 0.5]} target={[0, 0.3, 0]} intensity={70} angle={0.4} castShadow radius={2.2} />
      <Spotlight position={[0, 4.2, 0]} target={[0, 0.4, 0]} intensity={35} angle={0.35} />
    </group>
  )
}

function SmallChair() {
  const [sat, setSat] = useState(false)
  return (
    <group position={[0, 0, 0.3]}>
      <group
        position={[0, sat ? -0.12 : 0, 0]}
        onClick={() => {
          setSat(true)
          useCamera.getState().walkPose({ eye: [0, 0.95, -19.2], look: [0, 0.9, -20.5], lens: 40 }, { seconds: 1.6, ease: 'drift' })
        }}
      >
        <mesh material={surface('walnut', { tint: '#5a3a26' })} position={[0, 0.35, 0]}>
          <boxGeometry args={[0.28, 0.04, 0.28]} />
        </mesh>
        {([-0.1, 0.1] as const).map((x) =>
          ([-0.1, 0.1] as const).map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.16, z]} material={surface('brass')}>
              <cylinderGeometry args={[0.014, 0.014, 0.3, 6]} />
            </mesh>
          )),
        )}
        <mesh position={[0, 0.55, -0.12]} material={surface('walnut', { tint: '#5a3a26' })}>
          <boxGeometry args={[0.28, 0.32, 0.04]} />
        </mesh>
      </group>
      <Plaque position={[0, 1.05, 0.05]} title="Réservé : les habitants de 2100" width={0.75} />
      <LampPool position={[0.3, 2.8, 0.6]} target={[0, 0.5, 0]} intensity={80} angle={0.3} castShadow radius={1.4} />
    </group>
  )
}

function Past() {
  const { year, recordChoice } = useVisit()
  const room = rooms['passe-3'] as MemoryRoom
  const byId = Object.fromEntries(room.archives.map((c) => [c.id, c]))
  return (
    <group>
      <Basin year={year} />
      <Pedestal position={[-2.2, 0, 0.5]} height={0.7} />
      <Exhibit cartel={byId['de-brum']} position={OBJECTS[0].pos}>
        <mesh material={surface('walnut')}>
          <boxGeometry args={[0.3, 0.5, 0.3]} />
        </mesh>
      </Exhibit>
      <Pedestal position={[2.0, 0, -0.8]} height={0.7} />
      <Exhibit cartel={byId.accord} position={OBJECTS[1].pos}>
        <mesh material={surface('brass')} rotation={[0, 0, 0.35]}>
          <cylinderGeometry args={[0.01, 0.01, 0.26, 8]} />
        </mesh>
      </Exhibit>
      <Pedestal position={[-1.6, 0, -2.6]} height={0.7} />
      <Exhibit cartel={byId.retrait} position={OBJECTS[2].pos} onOpen={() => recordChoice('pour,pourquoi,pourtant')}>
        <mesh material={surface('paper', { tint: '#e0d8c8' })}>
          <boxGeometry args={[0.45, 0.32, 0.02]} />
        </mesh>
      </Exhibit>
      <mesh position={[-3.0, 0.7, -0.8]} material={surface('brass')}>
        <boxGeometry args={[0.07, 1.3, 0.07]} />
      </mesh>
      <Plaque position={[-3.0, 1.55, -0.7]} title={`${((year - 2006) * 0.08 + 0.8).toFixed(1)} m`} width={0.35} />
    </group>
  )
}

function Future() {
  const room = rooms['passe-3'] as MemoryRoom
  const sea = useRef<THREE.Mesh>(null)
  const seaMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a5a78', transparent: true, opacity: 0.65, roughness: 0.2 }), [])
  useFrame(({ clock }) => {
    if (sea.current) sea.current.position.y = 0.1 + Math.sin(clock.elapsedTime * 0.4) * 0.025
  })
  return (
    <group position={[0, 0, FUTURE_LOCAL_Z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={surface('terrazzo')} receiveShadow>
        <circleGeometry args={[3.2, 40]} />
      </mesh>
      <Bench position={[1.3, 0, 0.7]} memory={1} />
      <mesh ref={sea} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, -1.6]} material={seaMat}>
        <circleGeometry args={[2.5, 40]} />
      </mesh>
      <SmallChair />
      <Pedestal position={[-1.6, 0, 0.8]} height={0.7} />
      <Exhibit cartel={room.futur[0]} position={[-1.6, 0.9, 0.8]}>
        <mesh material={surface('paper')}>
          <boxGeometry args={[0.3, 0.4, 0.02]} />
        </mesh>
      </Exhibit>
    </group>
  )
}

function ShoesFrag() {
  return (
    <group position={[0.3, 0.06, FUTURE_LOCAL_Z + 0.8]}>
      {[-0.07, 0.07].map((x) => (
        <mesh key={x} position={[x, 0.03, 0]} rotation={[0.08, 0.15, 0]} material={surface('walnut', { tint: '#2a1c12' })}>
          <boxGeometry args={[0.09, 0.05, 0.2]} />
        </mesh>
      ))}
      <mesh position={[0, 0.01, 0]} material={amberMaterial(0.25)}>
        <sphereGeometry args={[0.03, 6, 6]} />
      </mesh>
    </group>
  )
}

export default function Climat({ id }: { id: VisitRoom }) {
  return <RoomShell id={id} objects={OBJECTS} past={<Past />} future={<Future />} fragment={<ShoesFrag />} light="night" />
}

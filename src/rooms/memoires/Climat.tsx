// Room 4 · Le Climat (passe-3): islands in rising water, then the empty chair for 2100.
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { rooms, type MemoryRoom } from '../../content/rooms'
import type { VisitRoom } from '../../core/progress'
import { Instanced, Bench, Pedestal, darkMaterial, amberMaterial } from '../../kit'
import { surface } from '../../kit/three/surface'
import { useCamera } from '../../museum/camera/store'
import { Exhibit } from './Exhibit'
import { FUTURE_LOCAL_Z, RoomShell } from './RoomShell'
import { useVisit, type RoomObject } from './useRoomVisit'

const OBJECTS: RoomObject[] = [
  { id: 'de-brum', pos: [-2.4, 0.9, 0.8], label: 'Tony de Brum' },
  { id: 'accord', pos: [2.2, 0.9, -0.6], label: 'Le stylo' },
  { id: 'retrait', pos: [-1.8, 0.9, -2.8], label: 'Le graphique' },
  { id: 'galles', pos: [1.9, 0.9, -4.0], label: '2100' },
]

function Basin({ year }: { year: number }) {
  const waterY = 0.08 + Math.max(0, (year - 2006) / 20) * 0.35
  const desks = year >= 2015
  const deskGeo = useMemo(() => new THREE.BoxGeometry(0.22, 0.05, 0.16), [])
  const waterMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#3a6a88',
        transparent: true,
        opacity: 0.72,
        roughness: 0.18,
        metalness: 0.05,
        transmission: 0.35,
        thickness: 0.2,
      }),
    [],
  )
  // fewer seats on the rim — not a plastic ring floating outside the basin
  const positions = useMemo(() => {
    const out: [number, number, number][] = []
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2
      out.push([Math.cos(a) * 2.05, 0.22, Math.sin(a) * 2.05])
    }
    return out
  }, [])
  return (
    <group position={[0, 0, -1.2]}>
      <mesh material={surface('concrete', { tint: '#6a6862' })} receiveShadow castShadow>
        <cylinderGeometry args={[2.2, 2.35, 0.4, 48]} />
      </mesh>
      <mesh position={[0, waterY, 0]} material={waterMat} receiveShadow>
        <cylinderGeometry args={[2.05, 2.05, 0.1, 48]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.4) * 0.7, waterY + 0.1, Math.sin(i * 1.4) * 0.7]} material={surface('plaster', { tint: '#c9b89a' })} castShadow>
          <boxGeometry args={[0.28, 0.1, 0.38]} />
        </mesh>
      ))}
      {desks && <Instanced geometry={deskGeo} material={surface('walnut', { tint: '#5a3a26' })} positions={positions} />}
      {desks &&
        positions.filter((_, i) => i % 4 === 0).map((p, i) => (
          <pointLight key={i} position={[p[0], 0.55, p[2]]} color="#ffb95a" intensity={1.4} distance={1.6} />
        ))}
      <pointLight position={[0, 1.8, 0]} color="#9fd6c6" intensity={6} distance={6} decay={2} />
    </group>
  )
}

function SmallChair() {
  const [sat, setSat] = useState(false)
  // local to Future — do not add FUTURE_LOCAL_Z again
  return (
    <group position={[0, 0, 0.4]}>
      <group
        position={[0, sat ? -0.15 : 0, 0]}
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
              <cylinderGeometry args={[0.015, 0.015, 0.32, 6]} />
            </mesh>
          )),
        )}
        <mesh position={[0, 0.55, -0.12]} material={surface('walnut', { tint: '#5a3a26' })}>
          <boxGeometry args={[0.28, 0.35, 0.04]} />
        </mesh>
      </group>
      <Html position={[0, 1.0, 0]} center style={{ color: '#e2c28a', fontSize: '0.75rem', whiteSpace: 'nowrap', textShadow: '0 1px 4px #000' }}>
        Réservé : les habitants de 2100
      </Html>
    </group>
  )
}

function Votes() {
  const { recordChoice } = useVisit()
  const [picked, setPicked] = useState<string[]>([])
  const options = ['pour', 'pourquoi', 'pourtant']
  return (
    <Html position={[0, 0.55, 0.15]} center style={{ width: '11rem' }}>
      <div className="paper" style={{ padding: '0.5rem', background: '#0c0e12ee' }}>
        <p style={{ color: '#e2c28a', margin: 0, fontSize: '0.8rem' }}>Trois votes</p>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            className="p-btn"
            style={{ display: 'block', width: '100%', marginTop: 4 }}
            disabled={picked.includes(o)}
            onClick={() => {
              const next = [...picked, o]
              setPicked(next)
              if (next.length === 3) recordChoice(next.join(','))
            }}
          >
            {o}
          </button>
        ))}
      </div>
    </Html>
  )
}

function Past() {
  const { year } = useVisit()
  const room = rooms['passe-3'] as MemoryRoom
  const byId = Object.fromEntries(room.archives.map((c) => [c.id, c]))
  return (
    <group>
      <hemisphereLight args={['#9fd6c6', '#1a2018', 0.4]} />
      <Basin year={year} />
      <Pedestal position={[OBJECTS[0].pos[0], 0, OBJECTS[0].pos[2]]} height={0.72} />
      <Exhibit cartel={byId['de-brum']} position={[OBJECTS[0].pos[0], 0.9, OBJECTS[0].pos[2]]}>
        <mesh material={surface('walnut')}><boxGeometry args={[0.35, 0.55, 0.35]} /></mesh>
      </Exhibit>
      <Pedestal position={[OBJECTS[1].pos[0], 0, OBJECTS[1].pos[2]]} height={0.72} />
      <Exhibit cartel={byId.accord} position={[OBJECTS[1].pos[0], 0.9, OBJECTS[1].pos[2]]}>
        <mesh material={surface('brass')} rotation={[0, 0, 0.4]}><cylinderGeometry args={[0.01, 0.01, 0.28, 8]} /></mesh>
      </Exhibit>
      <Pedestal position={[OBJECTS[2].pos[0], 0, OBJECTS[2].pos[2]]} height={0.72} />
      <Exhibit cartel={byId.retrait} position={[OBJECTS[2].pos[0], 0.9, OBJECTS[2].pos[2]]}>
        <mesh material={surface('paper', { tint: '#e0d8c8' })}><boxGeometry args={[0.5, 0.36, 0.02]} /></mesh>
      </Exhibit>
      <Pedestal position={[OBJECTS[3].pos[0], 0, OBJECTS[3].pos[2]]} height={0.72} />
      <group position={[OBJECTS[3].pos[0], 0.9, OBJECTS[3].pos[2]]}>
        <Votes />
      </group>
      <mesh position={[-3.2, 0.7, -1]} material={surface('brass')}>
        <boxGeometry args={[0.08, 1.4, 0.08]} />
      </mesh>
      <mesh position={[-3.2, 0.02, -1]} material={surface('concrete', { tint: '#5a5854' })}>
        <cylinderGeometry args={[0.18, 0.22, 0.04, 16]} />
      </mesh>
      <Html position={[-3.2, 1.6, -1]} center style={{ color: '#9fd6c6', fontSize: '0.7rem', textShadow: '0 1px 3px #000' }}>
        {((year - 2006) * 0.08 + 0.8).toFixed(1)} m
      </Html>
    </group>
  )
}

function Future() {
  const room = rooms['passe-3'] as MemoryRoom
  const sea = useRef<THREE.Mesh>(null)
  const seaMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a5a78', transparent: true, opacity: 0.7, roughness: 0.25 }), [])
  useFrame(({ clock }) => {
    if (sea.current) sea.current.position.y = 0.12 + Math.sin(clock.elapsedTime * 0.4) * 0.03
  })
  return (
    <group position={[0, 0, FUTURE_LOCAL_Z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={surface('terrazzo')} receiveShadow>
        <circleGeometry args={[3.5, 48]} />
      </mesh>
      <Bench position={[1.4, 0, 0.8]} memory={1} />
      {/* sea as a low pool on the floor — was a floating vertical plane */}
      <mesh ref={sea} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, -1.8]} material={seaMat}>
        <circleGeometry args={[2.8, 48]} />
      </mesh>
      <SmallChair />
      <Pedestal position={[-1.8, 0, 1.0]} height={0.72} />
      <Exhibit cartel={room.futur[0]} position={[-1.8, 0.9, 1.0]}>
        <mesh material={surface('paper')}><boxGeometry args={[0.35, 0.45, 0.02]} /></mesh>
      </Exhibit>
      <pointLight position={[0, 2.5, 0]} color="#9fd6c6" intensity={10} distance={9} />
    </group>
  )
}

function ShoesFrag() {
  return (
    <group position={[0.35, 0.08, FUTURE_LOCAL_Z + 0.9]}>
      {[-0.08, 0.08].map((x) => (
        <mesh key={x} position={[x, 0.04, 0]} rotation={[0.1, 0.2, 0]} material={darkMaterial()}>
          <boxGeometry args={[0.1, 0.06, 0.22]} />
        </mesh>
      ))}
      <mesh position={[0, 0.01, 0]} material={amberMaterial(0.3)}>
        <sphereGeometry args={[0.04, 6, 6]} />
      </mesh>
    </group>
  )
}

export default function Climat({ id }: { id: VisitRoom }) {
  return <RoomShell id={id} objects={OBJECTS} past={<Past />} future={<Future />} fragment={<ShoesFrag />} light="night" />
}

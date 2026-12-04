// Room 3 · L’IA générative (futur-2): words into a glowing web, then the 20 W bulb.
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { rooms, type MemoryRoom } from '../../content/rooms'
import type { VisitRoom } from '../../core/progress'
import { Instanced, Pedestal, pearlMaterial, amberMaterial } from '../../kit'
import { surface } from '../../kit/three/surface'
import { useCamera } from '../../museum/camera/store'
import { Exhibit } from './Exhibit'
import { FUTURE_LOCAL_Z, RoomShell } from './RoomShell'
import { useVisit, type RoomObject } from './useRoomVisit'

const OBJECTS: RoomObject[] = [
  { id: 'imagenet', pos: [-2.4, 1.0, 1.0], label: 'ImageNet' },
  { id: 'annotateurs', pos: [2.2, 0.9, -0.4], label: 'Le bureau' },
  { id: 'mot', pos: [0, 1.0, -2.2], label: 'La machine' },
  { id: 'copies', pos: [-1.6, 1.0, -3.8], label: 'Les copies' },
]

const REPLIES: Record<string, string> = {
  demain: 'Demain est déjà écrit quelque part.',
  oui: 'Oui. Ensuite vient la question.',
  non: 'Non. Et pourtant ça continue.',
  humain: 'Vingt watts. C’est tout.',
}

function WordFall({ year }: { year: number }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(0.32, 0.1), [])
  const mat = useMemo(() => pearlMaterial(1), [])
  const n = Math.min(28, 6 + Math.floor((year - 2006) * 1.2))
  const positions = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => {
      const col = i % 7
      const row = Math.floor(i / 7)
      // slips of paper on a slanted desk — no hovering scraps
      return [-1.05 + col * 0.35, 0.92 + row * 0.02, -1.55 + row * 0.28] as [number, number, number]
    })
  }, [])
  return (
    <group>
      <mesh position={[0, 0.78, -1.35]} rotation={[-0.35, 0, 0]} material={surface('walnut', { tint: '#5a3a26', ao: true })} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.06, 1.4]} />
      </mesh>
      <mesh position={[0, 0.38, -1.0]} material={surface('walnut', { tint: '#4a3020' })} castShadow>
        <boxGeometry args={[2.4, 0.72, 0.7]} />
      </mesh>
      <Instanced geometry={geo} material={mat} positions={positions.slice(0, n)} />
      <mesh position={[0, 1.35, -2.0]}>
        <sphereGeometry args={[0.55, 24, 18]} />
        <meshStandardMaterial color="#2a1830" emissive="#c9b8f0" emissiveIntensity={0.2 + (year - 2006) * 0.025} roughness={0.55} metalness={0.15} transparent opacity={0.55} />
      </mesh>
      <pointLight position={[0, 1.6, -1.2]} color="#d4c0f0" intensity={4} distance={5} decay={2} />
    </group>
  )
}

function WordBox() {
  const { recordChoice } = useVisit()
  const [out, setOut] = useState('')
  return (
    <Html position={[0, 0.55, 0.2]} center style={{ width: '12rem' }}>
      <form
        className="paper"
        style={{ padding: '0.5rem 0.7rem', background: '#0c0e12ee' }}
        onSubmit={(e) => {
          e.preventDefault()
          const fd = new FormData(e.currentTarget)
          const w = String(fd.get('w') || '').trim().toLowerCase().slice(0, 24)
          if (!w) return
          recordChoice(w)
          setOut(REPLIES[w] ?? `« ${w} » : une phrase locale, rien de plus.`)
        }}
      >
        <label htmlFor="ia-word" style={{ color: '#e2c28a', fontSize: '0.8rem' }}>
          Un mot
        </label>
        <input id="ia-word" name="w" maxLength={24} style={{ width: '100%', marginTop: 4 }} />
        {out && <p style={{ color: '#fff3dc', fontSize: '0.85rem' }}>{out}</p>}
      </form>
    </Html>
  )
}

function Bulb20W() {
  const bulb = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (bulb.current) (bulb.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.2 + Math.sin(clock.elapsedTime * 2) * 0.15
  })
  return (
    <group position={[0, 0.9, 1.6]}>
      <Pedestal height={0.55} />
      <mesh
        ref={bulb}
        position={[0, 0.72, 0]}
        onClick={() =>
          useCamera.getState().walkPose({ eye: [0, 1.5, -16.5], look: [0, 1.6, -20], lens: 35 }, { seconds: 2.5, ease: 'reveal' })
        }
      >
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#ffe8a8" emissive="#ffb95a" emissiveIntensity={1.3} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.95, 0]} material={surface('brass')}>
        <cylinderGeometry args={[0.01, 0.02, 0.2, 8]} />
      </mesh>
      <Html position={[0, 1.15, 0]} center style={{ color: '#e2c28a', fontSize: '0.8rem', textShadow: '0 1px 4px #000' }}>
        20 W : un cerveau humain
      </Html>
      <pointLight position={[0, 1.0, 0.3]} color="#ffc090" intensity={8} distance={5} decay={2} />
    </group>
  )
}

function Past() {
  const { year } = useVisit()
  const room = rooms['futur-2'] as MemoryRoom
  const byId = Object.fromEntries(room.archives.map((c) => [c.id, c]))
  return (
    <group>
      <hemisphereLight args={['#c8b8e0', '#1a1418', 0.4]} />
      <WordFall year={year} />
      <Pedestal position={[OBJECTS[0].pos[0], 0, OBJECTS[0].pos[2]]} height={0.78} />
      <Exhibit cartel={byId.imagenet} position={[OBJECTS[0].pos[0], 0.95, OBJECTS[0].pos[2]]}>
        <mesh material={surface('paper')}><boxGeometry args={[0.5, 0.6, 0.02]} /></mesh>
      </Exhibit>
      {/* annotators desk with legs — was a floating slab */}
      <group position={[OBJECTS[1].pos[0], 0, OBJECTS[1].pos[2]]}>
        <mesh position={[0, 0.72, 0]} material={surface('walnut', { tint: '#5a3a26' })} castShadow>
          <boxGeometry args={[0.75, 0.05, 0.5]} />
        </mesh>
        {([-0.3, 0.3] as const).map((x) =>
          ([-0.18, 0.18] as const).map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.36, z]} material={surface('walnut', { tint: '#4a3020' })}>
              <boxGeometry args={[0.06, 0.72, 0.06]} />
            </mesh>
          )),
        )}
        <Exhibit cartel={byId.annotateurs} position={[0, 0.9, 0]}>
          <mesh material={pearlMaterial(1)}><boxGeometry args={[0.2, 0.28, 0.02]} /></mesh>
        </Exhibit>
      </group>
      <group position={OBJECTS[2].pos}>
        <Pedestal height={0.7} />
        <WordBox />
      </group>
      <Pedestal position={[OBJECTS[3].pos[0], 0, OBJECTS[3].pos[2]]} height={0.72} />
      <Exhibit cartel={byId['vingt-watts']} position={[OBJECTS[3].pos[0], 0.9, OBJECTS[3].pos[2]]}>
        <mesh material={surface('brass')}><boxGeometry args={[0.45, 0.32, 0.04]} /></mesh>
      </Exhibit>
    </group>
  )
}

function Future() {
  const room = rooms['futur-2'] as MemoryRoom
  const drawerGeo = useMemo(() => new THREE.BoxGeometry(0.38, 0.32, 0.35), [])
  const drawers = useMemo(
    () => Array.from({ length: 24 }, (_, i) => [((i % 6) - 2.5) * 0.45, 0.55 + Math.floor(i / 6) * 0.4, -2.35] as [number, number, number]),
    [],
  )
  return (
    <group position={[0, 0, FUTURE_LOCAL_Z]}>
      {/* cabinet carcass so drawers do not float */}
      <mesh position={[0, 1.35, -2.55]} material={surface('walnut', { tint: '#3a2618' })} castShadow>
        <boxGeometry args={[3.2, 2.2, 0.16]} />
      </mesh>
      <mesh position={[0, 0.08, -2.3]} material={surface('walnut', { tint: '#2e1e14' })}>
        <boxGeometry args={[3.3, 0.16, 0.6]} />
      </mesh>
      <Instanced geometry={drawerGeo} material={surface('walnut', { tint: '#5a3a26' })} positions={drawers} />
      <mesh position={[1.8, 0.9, 0.5]} material={surface('brass')}>
        <cylinderGeometry args={[0.04, 0.04, 2.2, 8]} />
      </mesh>
      <mesh position={[1.8, 0.35, 1.4]} material={amberMaterial(0.6)}>
        <boxGeometry args={[0.5, 0.35, 0.5]} />
      </mesh>
      <Pedestal position={[-1.8, 0, 0.8]} height={0.72} />
      <Exhibit cartel={room.futur[0]} position={[-1.8, 0.9, 0.8]}>
        <mesh material={surface('paper')}><boxGeometry args={[0.35, 0.45, 0.02]} /></mesh>
      </Exhibit>
      <Bulb20W />
    </group>
  )
}

function MugFrag() {
  return (
    <group position={[-2.0, 0.95, FUTURE_LOCAL_Z + 1.2]}>
      <mesh material={surface('plaster', { tint: '#c9b8a0' })}>
        <cylinderGeometry args={[0.07, 0.06, 0.12, 12]} />
      </mesh>
      <pointLight position={[0, 0.1, 0]} color="#ffb95a" intensity={2} distance={1.2} />
    </group>
  )
}

export default function IaGenerative({ id }: { id: VisitRoom }) {
  return <RoomShell id={id} objects={OBJECTS} past={<Past />} future={<Future />} fragment={<MugFrag />} light="brain" />
}

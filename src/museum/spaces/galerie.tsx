// Gallery corridor « 20 ans de Nuit de l’Info »: a dark curve, one moon lamp per edition, thin → full.
import { Html } from '@react-three/drei'
import { useMemo } from 'react'
import { expo } from '../../content/rooms'
import { Crescent, colors } from '../../kit'
import { surface } from '../../kit/three/surface'
import { LampPool } from '../../kit/three/light'
import type { Vec3 } from '../camera/types'

const N = Math.max(1, expo.length)

/** Point on a gentle left curve (entrance at z = 0, walking −Z). */
function along(i: number, of = N): { pos: Vec3; yaw: number } {
  const t = (i + 0.5) / of
  const z = -1.5 - t * 14
  const x = Math.sin(t * Math.PI) * 2.4
  const yaw = -Math.cos(t * Math.PI) * 0.55
  return { pos: [x, 0, z], yaw }
}

export function Galerie() {
  const floor = useMemo(() => surface('terrazzo', { tint: '#2a2826' }), [])
  const wall = useMemo(() => surface('plaster', { tint: '#1a1816', memory: 0.7 }), [])
  return (
    <group>
      <color attach="background" args={[colors.night]} />
      <ambientLight intensity={0.16} />
      <hemisphereLight args={['#c8b89a', '#1a1612', 0.3]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8]} material={floor} receiveShadow>
        <planeGeometry args={[10, 20]} />
      </mesh>
      {/* curved side walls as soft slabs */}
      {Array.from({ length: 8 }, (_, i) => {
        const a = along(i, 8)
        return (
          <mesh key={i} position={[a.pos[0] + 3.2, 1.6, a.pos[2]]} rotation={[0, a.yaw, 0]} material={wall}>
            <boxGeometry args={[0.2, 3.2, 2.4]} />
          </mesh>
        )
      })}
      <LampPool position={[0, 4.5, -2]} target={[0, 1, -6]} intensity={48} angle={0.6} castShadow radius={2.6} />
      <Html position={[0, 2.6, -1.2]} center style={{ pointerEvents: 'none' }}>
        <p style={{ color: '#e2c28a', letterSpacing: '0.2em', fontSize: '0.85rem', margin: 0, textShadow: '0 1px 4px #000' }}>FERME À L’AUBE</p>
      </Html>
      {expo.map((e, i) => {
        const { pos, yaw } = along(i)
        const phase = 0.08 + (i / Math.max(1, N - 1)) * 0.85
        const missing = !e.source && e.mark === 'Archives'
        return (
          <group key={e.id} position={pos} rotation={[0, yaw, 0]}>
            {/* brass stem so the crescent is not a floating light */}
            <mesh position={[0, 1.9, 0]} material={surface('brass')}>
              <cylinderGeometry args={[0.02, 0.035, 1.0, 10]} />
            </mesh>
            <mesh position={[0, 1.35, 0]} material={surface('brass')}>
              <cylinderGeometry args={[0.12, 0.16, 0.06, 16]} />
            </mesh>
            <Crescent position={[0, 2.45, 0]} size={0.35 + phase * 0.25} phase={phase} glow={0.6 + phase * 0.5} />
            <mesh position={[0, 0.7, 0.05]} material={surface('walnut', { tint: '#3a2818' })} castShadow>
              <boxGeometry args={[0.7, 1.4, 0.06]} />
            </mesh>
            <mesh position={[0, 0.02, 0.1]} material={surface('walnut', { tint: '#2a1c12' })}>
              <boxGeometry args={[0.85, 0.08, 0.4]} />
            </mesh>
            <Html position={[0, 0.7, 0.12]} center style={{ width: '9rem', textAlign: 'center', color: '#e6e4df', fontSize: '0.78rem' }}>
              <strong style={{ color: '#ffd59a' }}>{e.year}</strong>
              <br />
              {e.title}
              <br />
              <span style={{ color: '#8a9ab2' }}>{missing ? 'archives manquantes' : e.text}</span>
            </Html>
            <pointLight position={[0, 2.5, 0.3]} color="#ffb95a" intensity={2 + phase * 3.5} distance={4} />
          </group>
        )
      })}
      {/* end of the corridor: 2031 is the last lamp in expo */}
      <mesh position={[0, 0.02, -16]} rotation={[-Math.PI / 2, 0, 0]} material={surface('brass')}>
        <ringGeometry args={[0.3, 0.45, 32]} />
      </mesh>
    </group>
  )
}

export function galerieStations() {
  const stations = [
    { id: 'in', eye: [0, 1.6, -0.8] as Vec3, look: [0.6, 1.5, -4] as Vec3, lens: 32, next: [{ to: 'mid' }], label: 'L’entrée' },
    { id: 'mid', eye: [1.2, 1.6, -7] as Vec3, look: [1.8, 1.8, -10] as Vec3, lens: 35, next: [{ to: 'in' }, { to: 'end' }], label: 'Au milieu' },
    { id: 'end', eye: [0.4, 1.6, -13.5] as Vec3, look: [0.2, 2.2, -15.5] as Vec3, lens: 40, next: [{ to: 'mid' }], label: '2031' },
  ]
  return { space: 'galerie', start: 'in', stations }
}

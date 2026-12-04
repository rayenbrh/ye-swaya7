// The office (futur-3), 6 × 7 m around the desk at z = −7 (the room stations of spaces/index.ts frame it).
// A walnut desk with two drawers, one lamp, a small window with the moon, shelves. When the old letter has been
// read, the lights come up one by one on what was behind: the visitor's own choices, aged, dated 2026.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { VISIT, type Progress } from '../../core/progress'
import { useProgress } from '../../core/store'
import { crescentGeometry } from '../../kit/three/geometry'
import { surface } from '../../kit/three/surface'
import { textTexture } from '../../kit/three/textTexture'
import { ContactShadow, LampPool } from '../../kit/three/light'
import { Curator } from '../Curator'
import { useOfficeStage } from '../Office'
import type { V3 } from '../../kit/three/nerve'

const C: V3 = [0, 0, -7]

function Label({ position, title, text, rotation = 0, w = 0.5 }: { position: V3; title: string; text?: string; rotation?: number; w?: number }) {
  const tex = useMemo(() => textTexture({ title, text, width: 512, height: 320, background: '#d8c9a6', color: '#3a2a1a' }), [title, text])
  return (
    <mesh position={position} rotation={[0, rotation, 0]}>
      <planeGeometry args={[w, w * 0.62]} />
      <meshStandardMaterial map={tex} roughness={0.9} />
    </mesh>
  )
}

/** One thing on the shelves: lights up at its turn. */
function Relic({ i, position, children, on }: { i: number; position: V3; children: ReactNode; on: boolean }) {
  const l = useRef<THREE.PointLight>(null)
  const t0 = useRef<number | null>(null)
  useFrame(({ clock }) => {
    if (!l.current) return
    if (!on) {
      l.current.intensity = 0
      t0.current = null
      return
    }
    t0.current ??= clock.elapsedTime
    const k = Math.max(0, Math.min(1, (clock.elapsedTime - t0.current - i * 1.1) / 0.8))
    l.current.intensity = 3.2 * k
  })
  return (
    <group position={position}>
      {children}
      <pointLight ref={l} position={[0, 0.5, 0.45]} color="#ffcf8a" intensity={0} distance={1.6} decay={2} />
    </group>
  )
}

/** What the office keeps: one thing per room, or a dust sheet where the visitor did not go. */
function relics(p: Progress) {
  return VISIT.map((v) => {
    const seen = p.phases[v.room] !== 'past' || p.seen.includes(v.room)
    const c = p.choices[v.choice]
    const title = !seen ? 'Sous un drap' : v.choice === 'app' ? 'Photo délavée' : v.choice === 'year' ? 'Calendrier' : v.choice === 'word' ? 'Un mot' : v.choice === 'votes' ? 'Trois votes' : 'Un tiroir'
    const text = !seen ? 'Des choses que vous n’avez pas vues.' : c ? `${c} · 2026` : 'Rien choisi · 2026'
    return { room: v.room, title, text, seen }
  })
}

export function Bureau() {
  const p = useProgress((s) => s.p)
  const stage = useOfficeStage()
  const lit = stage === 'office' || stage === 'end'
  const list = useMemo(() => relics(p), [p])
  const moon = useMemo(() => crescentGeometry(0.2, 0.01), [])
  return (
    <group>
      <color attach="background" args={['#0a0806']} />
      <ambientLight intensity={0.2} />
      <hemisphereLight args={['#c8b89a', '#2a2018', 0.45]} />
      <pointLight position={[0, 2.6, -7]} color="#ffc090" intensity={8} distance={8} decay={2} />
      {/* floor, walls, ceiling */}
      <mesh position={[0, 0, -7]} rotation={[-Math.PI / 2, 0, 0]} material={surface('walnut', { tint: '#4a3020' })} receiveShadow>
        <planeGeometry args={[6, 7]} />
      </mesh>
      {[
        { p: [0, 1.6, -10.5] as V3, r: 0, w: 6 },
        { p: [-3, 1.6, -7] as V3, r: Math.PI / 2, w: 7 },
        { p: [3, 1.6, -7] as V3, r: -Math.PI / 2, w: 7 },
      ].map((w, i) => (
        <mesh key={i} position={w.p} rotation={[0, w.r, 0]} material={surface('plaster', { tint: '#5a5248', floorY: 0 })}>
          <planeGeometry args={[w.w, 3.2]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.95, 1.6, -3.5]} material={surface('plaster', { tint: '#5a5248' })}>
          <boxGeometry args={[2.1, 3.2, 0.2]} />
        </mesh>
      ))}
      <mesh position={[0, 3.2, -7]} rotation={[Math.PI / 2, 0, 0]} material={surface('plaster', { tint: '#2a2622' })}>
        <planeGeometry args={[6, 7]} />
      </mesh>
      {/* the small window with the moon */}
      <group position={[1.6, 2.1, -10.45]}>
        <mesh>
          <planeGeometry args={[0.9, 0.7]} />
          <meshBasicMaterial color="#0c1424" />
        </mesh>
        <mesh geometry={moon} position={[0.15, 0.1, 0.01]} scale={0.12}>
          <meshBasicMaterial color={new THREE.Color('#e9e2cf').multiplyScalar(1.6)} toneMapped={false} />
        </mesh>
        <pointLight position={[0, 0, 0.6]} color="#9fb4d8" intensity={1.2} distance={4} decay={2} />
      </group>
      {/* the desk, two drawers, one lamp */}
      <group position={C}>
        <mesh position={[0, 0.74, 0]} material={surface('walnut', { tint: '#6a4228', ao: true })} castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.06, 0.9]} />
        </mesh>
        {[-0.78, 0.78].map((x) => (
          <mesh key={x} position={[x, 0.37, 0]} material={surface('walnut', { tint: '#4a3020' })} castShadow>
            <boxGeometry args={[0.24, 0.72, 0.84]} />
          </mesh>
        ))}
        {[0.55, 0.3].map((y, i) => (
          <mesh key={y} position={[0.78, y, 0.43 + (i === 1 && p.revealed ? 0.25 : 0)]} material={surface('walnut', { tint: '#7a5236' })}>
            <boxGeometry args={[0.22, 0.2, 0.02]} />
          </mesh>
        ))}
        <ContactShadow position={[0, 0, 0]} size={[2, 1.1]} opacity={0.6} />
        <group position={[-0.6, 0.77, -0.2]}>
          <mesh material={surface('brass')}>
            <cylinderGeometry args={[0.012, 0.08, 0.42, 12]} />
          </mesh>
          <mesh position={[0, 0.25, 0.06]} rotation={[0.5, 0, 0]} material={surface('brass')}>
            <coneGeometry args={[0.12, 0.14, 16, 1, true]} />
          </mesh>
        </group>
        <LampPool position={[-0.55, 1.1, -0.1]} target={[0, 0.74, 0.1]} intensity={28} angle={0.65} distance={4.5} />
        <pointLight position={[-0.5, 1.35, 0]} color="#ffc090" intensity={6} distance={4} decay={2} />
        {/* the letter on the desk */}
        <mesh position={[0.1, 0.775, 0.1]} rotation={[-Math.PI / 2, 0, 0.08]}>
          <planeGeometry args={[0.3, 0.42]} />
          <meshStandardMaterial color={p.letter ? '#d9c59a' : '#efe6d2'} roughness={0.95} />
        </mesh>
        {/* desk apron so the top is not a floating slab */}
        <mesh position={[0, 0.62, 0]} material={surface('walnut', { tint: '#5a3a26' })}>
          <boxGeometry args={[1.7, 0.18, 0.82]} />
        </mesh>
      </group>
      {/* shelves along the back wall: what was behind */}
      <mesh position={[0, 0.9, -10.35]} material={surface('walnut', { tint: '#2e1e14' })}>
        <boxGeometry args={[5.5, 0.08, 0.5]} />
      </mesh>
      <mesh position={[0, 1.2, -10.25]} material={surface('walnut', { tint: '#3a2618' })}>
        <boxGeometry args={[5.4, 0.04, 0.36]} />
      </mesh>
      <mesh position={[0, 1.9, -10.25]} material={surface('walnut', { tint: '#3a2618' })}>
        <boxGeometry args={[5.4, 0.04, 0.36]} />
      </mesh>
      {([-2.65, 2.65] as const).map((x) => (
        <mesh key={x} position={[x, 1.55, -10.25]} material={surface('walnut', { tint: '#3a2618' })}>
          <boxGeometry args={[0.08, 1.3, 0.4]} />
        </mesh>
      ))}
      {list.map((r, i) => {
        const x = -2.2 + i * 1.1
        return (
          <Relic key={r.room} i={i} on={lit} position={[x, 1.22, -10.22]}>
            {r.seen ? (
              <mesh position={[0, 0.16, 0]} rotation={[-0.15, 0, 0]}>
                <boxGeometry args={[0.34, 0.3, 0.03]} />
                <meshStandardMaterial color="#b9a888" roughness={0.9} />
              </mesh>
            ) : (
              <mesh position={[0, 0.2, 0]}>
                <coneGeometry args={[0.26, 0.42, 9]} />
                <meshStandardMaterial color="#d9d4c8" roughness={1} />
              </mesh>
            )}
            <Label position={[0, -0.12, 0.22]} title={r.title} text={r.text} w={0.42} />
          </Relic>
        )
      })}
      {p.fragments.length > 0 && (
        <Relic i={5} on={lit} position={[0, 1.92, -10.22]}>
          <Label position={[0, 0.3, 0.05]} title="Trouvés" text={`${p.fragments.length} sur 5`} w={0.42} />
        </Relic>
      )}
      <Curator at={[-1.9, 0, -8.2]} facing={0.6} always />
    </group>
  )
}

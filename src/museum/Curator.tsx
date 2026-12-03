// The guide in 3D: a standing figure of 1.8 m, a long jacket, a small enamel badge that catches the light, the face
// always lost in backlight (rim light behind, dark front). He breathes, turns his head towards you when he speaks,
// lifts one hand, and steps into the light with a spotlight click. The same figure in every space.
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { create } from 'zustand'
import { sfx } from '../core/audio'
import { useUi } from '../core/ui'
import type { V3 } from '../kit/three/nerve'

export const useCurator = create<{ lit: boolean; set(p: { lit?: boolean }): void }>((set) => ({ lit: false, set: (p) => set(p) }))

const coatProfile: [number, number][] = [
  [0, 0], [0.2, 0.02], [0.24, 0.12], [0.23, 0.5], [0.21, 0.9], [0.2, 1.15], [0.23, 1.36], [0.21, 1.44], [0.13, 1.47], [0.06, 1.5], [0, 1.5],
]

/** `at`: where he stands in the light; `facing`: his yaw at rest. Off-light he waits 1.6 m back, in the dark. */
export function Curator({ at, facing = 0, always = false }: { at: V3; facing?: number; always?: boolean }) {
  const lit = useCurator((s) => s.lit) || always
  const root = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const arm = useRef<THREE.Group>(null)
  const spot = useRef<THREE.SpotLight>(null)
  const amount = useRef(lit ? 1 : 0)
  const { coat, dark, badge, skin } = useMemo(() => {
    const coat = new THREE.LatheGeometry(coatProfile.map(([r, y]) => new THREE.Vector2(r, y)), 28)
    const dark = new THREE.MeshStandardMaterial({ color: '#141211', roughness: 0.85, metalness: 0 })
    const badge = new THREE.MeshStandardMaterial({ color: '#d9c7a0', emissive: '#ffcf8a', emissiveIntensity: 0.6, metalness: 0.7, roughness: 0.25 })
    const skin = new THREE.MeshStandardMaterial({ color: '#1c1714', roughness: 0.9 })
    return { coat, dark, badge, skin }
  }, [])
  useEffect(() => () => [coat, dark, badge, skin].forEach((x) => x.dispose()), [coat, dark, badge, skin])
  // the spotlight click when he steps in
  useEffect(() => {
    if (lit && !always) sfx('click')
  }, [lit, always])
  const target = useMemo(() => new THREE.Object3D(), [])

  useFrame(({ camera, clock }, dt) => {
    const g = root.current
    if (!g) return
    amount.current += ((lit ? 1 : 0) - amount.current) * Math.min(1, dt * 1.4)
    const back = (1 - amount.current) * 1.6
    g.position.set(at[0] - Math.sin(facing) * back, at[1], at[2] - Math.cos(facing) * back)
    // breath
    const t = clock.elapsedTime
    g.scale.set(1, 1 + Math.sin(t * 1.1) * 0.004, 1)
    // the head turns towards the visitor when he speaks
    const speaking = useUi.getState().subtitle?.speaker === 'Le guide'
    if (head.current) {
      const to = new THREE.Vector3().subVectors(camera.position, g.position)
      const want = Math.atan2(to.x, to.z) - facing
      const clamped = speaking ? Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(want), Math.cos(want)))) : Math.sin(t * 0.2) * 0.15
      head.current.rotation.y += (clamped - head.current.rotation.y) * Math.min(1, dt * 3)
    }
    if (arm.current) {
      const lift = speaking ? 0.55 + Math.sin(t * 1.7) * 0.08 : 0.05
      arm.current.rotation.x += (-lift - arm.current.rotation.x) * Math.min(1, dt * 2.5)
    }
    if (spot.current) spot.current.intensity = 26 * amount.current
    target.position.set(g.position.x, 1.2, g.position.z)
  })

  return (
    <group>
      <group ref={root} rotation={[0, facing, 0]}>
        <mesh geometry={coat} material={dark} castShadow />
        {/* shoulders and neck */}
        <mesh position={[0, 1.47, 0]} material={dark} scale={[1.55, 0.42, 0.9]}>
          <sphereGeometry args={[0.15, 16, 10]} />
        </mesh>
        <mesh position={[0, 1.58, 0]} material={skin}>
          <cylinderGeometry args={[0.05, 0.055, 0.12, 10]} />
        </mesh>
        <group ref={head} position={[0, 1.7, 0]}>
          <mesh material={skin} scale={[0.9, 1.08, 1]}>
            <sphereGeometry args={[0.105, 20, 14]} />
          </mesh>
        </group>
        {/* arms: the right one lifts a little when he speaks */}
        <mesh position={[-0.25, 1.1, 0]} rotation={[0, 0, 0.06]} material={dark}>
          <cylinderGeometry args={[0.045, 0.06, 0.66, 10]} />
        </mesh>
        <group ref={arm} position={[0.25, 1.42, 0]}>
          <mesh position={[0, -0.32, 0]} rotation={[0, 0, -0.06]} material={dark}>
            <cylinderGeometry args={[0.045, 0.06, 0.66, 10]} />
          </mesh>
        </group>
        {/* the enamel badge: « Guide 100 % humain » */}
        <mesh position={[0.1, 1.33, 0.205]} rotation={[-0.08, 0, 0]} material={badge}>
          <cylinderGeometry args={[0.022, 0.022, 0.006, 16]} />
        </mesh>
        {/* backlight: a warm rim from behind and above; the front stays dark */}
        <pointLight position={[0, 1.9, -0.9]} color="#ffc27a" intensity={5} distance={2.6} decay={2} />
      </group>
      <spotLight ref={spot} position={[at[0] - Math.sin(facing) * 1.2, 4.4, at[2] - Math.cos(facing) * 1.2]} target={target} color="#ffd29a" intensity={0} angle={0.36} penumbra={0.55} distance={9} decay={1.6} />
      <primitive object={target} />
    </group>
  )
}

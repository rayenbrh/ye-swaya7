// Synapse door at local z = −6 (world −13): impulse reaches the gap and loses itself.
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Phase } from '../../core/progress'
import { Synapse, type SynapseHandle } from '../../kit/three/nerve/synapse'
import { surface } from '../../kit/three/surface'

/** Local z of the 2046 threshold when the room group sits at ROOM_CENTER. */
export const DOOR_LOCAL_Z = -6

export function GlitchDoor({ phase, futureMemory }: { phase: Phase; futureMemory: number }) {
  const door = useRef<SynapseHandle | null>(null)
  const crackle = useRef<THREE.Points>(null)
  const played = useRef<Phase | null>(null)
  const positions = useMemo(() => {
    const n = 48
    const a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      a[i * 3] = (Math.random() - 0.5) * 1.8
      a[i * 3 + 1] = 0.4 + Math.random() * 2.2
      a[i * 3 + 2] = (Math.random() - 0.5) * 0.3
    }
    return a
  }, [])

  useEffect(() => {
    const h = door.current
    if (!h || played.current === phase) return
    played.current = phase
    if (phase === 'glitch' || phase === 'challenge') void h.refuse()
    else if (phase === 'restored') void h.open()
    else h.close()
  }, [phase])

  useFrame(({ clock }) => {
    const pts = crackle.current
    if (!pts) return
    const show = phase === 'glitch' || phase === 'challenge'
    pts.visible = show
    if (!show) return
    const m = pts.material as THREE.PointsMaterial
    m.opacity = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(clock.elapsedTime * 9))
    pts.rotation.y = Math.sin(clock.elapsedTime * 2.4) * 0.08
  })

  return (
    <group position={[0, 0, DOOR_LOCAL_Z]}>
      <Synapse
        ref={(h) => {
          door.current = h
        }}
        position={[0, 0, 0]}
        width={2.4}
        height={3.6}
        gap={0.45}
        leaf="walnut"
      />
      {futureMemory < 0.5 && (
        <mesh position={[0, 1.7, -0.35]} material={surface('felt', { tint: '#0a0a0c', memory: futureMemory })}>
          <planeGeometry args={[2.2, 3.2]} />
        </mesh>
      )}
      <points ref={crackle}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#ffb95a" size={0.04} transparent opacity={0.4} depthWrite={false} sizeAttenuation />
      </points>
    </group>
  )
}

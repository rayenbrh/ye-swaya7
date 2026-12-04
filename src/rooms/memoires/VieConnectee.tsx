// Room 1 · La Vie connectée (futur-1): screens wake with the years, then the last infinite scroll.
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { rooms, type MemoryRoom } from '../../content/rooms'
import type { VisitRoom } from '../../core/progress'
import { GlassCase, Instanced, Pedestal, amberMaterial, darkMaterial, pearlMaterial } from '../../kit'
import { surface } from '../../kit/three/surface'
import { useCamera } from '../../museum/camera/store'
import { Exhibit } from './Exhibit'
import { FUTURE_LOCAL_Z, RoomShell } from './RoomShell'
import { useVisit, type RoomObject } from './useRoomVisit'

const OBJECTS: RoomObject[] = [
  { id: 'mpesa', pos: [-2.2, 0.9, 1.2], label: 'M-Pesa' },
  { id: 'chauffeur', pos: [2.0, 0.9, 0.2], label: 'Le support' },
  { id: 'carte', pos: [-1.8, 0.9, -2.4], label: 'La carte' },
  { id: 'appel', pos: [1.9, 0.9, -3.6], label: 'L’appel' },
]

function CityScreens({ year }: { year: number }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(0.28, 0.48), [])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1a2230', emissive: '#5fa8dc', emissiveIntensity: 0, toneMapped: false }), [])
  const positions = useMemo(() => {
    const out: [number, number, number][] = []
    for (let i = 0; i < 48; i++) {
      const col = i % 8
      const row = Math.floor(i / 8)
      // flush to a facade wall at z = −4.55 so screens never float in void
      out.push([-3.15 + col * 0.9, 0.95 + (row % 3) * 0.7, -4.52])
    }
    return out
  }, [])
  useFrame(() => {
    const lit = Math.max(0, Math.min(1, (year - 2007) / 13))
    mat.emissiveIntensity = lit * (year >= 2020 ? 1.4 : 0.9)
    mat.emissive = new THREE.Color(year >= 2020 ? '#f0c8a0' : '#5fa8dc')
  })
  return (
    <group>
      <mesh position={[0, 2.0, -4.62]} material={surface('concrete', { tint: '#2a2830' })} receiveShadow>
        <boxGeometry args={[7.4, 4.0, 0.18]} />
      </mesh>
      <mesh position={[0, 0.02, -3.6]} rotation={[-Math.PI / 2, 0, 0]} material={surface('concrete', { tint: '#3a3834' })} receiveShadow>
        <planeGeometry args={[7.4, 2.2]} />
      </mesh>
      <Instanced geometry={geo} material={mat} positions={positions} />
      <pointLight position={[0, 2.4, -3.8]} color="#ffc090" intensity={6} distance={8} decay={2} />
    </group>
  )
}

function ScrollRibbon() {
  const [done, setDone] = useState(false)
  const scroll = useRef(0)
  const mesh = useRef<THREE.Mesh>(null)
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        uniforms: { uScroll: { value: 0 }, uEnd: { value: 0 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: `uniform float uScroll; uniform float uEnd; varying vec2 vUv;
          void main(){
            float y = fract(vUv.y * 14.0 - uScroll);
            vec3 c = mix(vec3(0.2,0.35,0.55), vec3(1.0,0.72,0.35), step(0.82, y));
            float a = 0.55 + 0.35 * (1.0 - uEnd);
            gl_FragColor = vec4(c * (1.4 - uEnd), a);
          }`,
        toneMapped: false,
      }),
    [],
  )
  useFrame((_, dt) => {
    if (done) return
    scroll.current += dt * 0.35
    mat.uniforms.uScroll.value = scroll.current
  })
  const onWheel = (e: { deltaY: number; stopPropagation: () => void }) => {
    e.stopPropagation()
    if (done) return
    scroll.current += e.deltaY * 0.002
    if (scroll.current > 18) {
      setDone(true)
      mat.uniforms.uEnd.value = 1
      useCamera.getState().walkPose({ eye: [0.2, 1.5, -4.2], look: [0, 1.8, -5.5], lens: 40 }, { seconds: 2.2, ease: 'drift' })
    }
  }
  return (
    <group position={[0, 2.4, -1.5]}>
      <mesh ref={mesh} material={mat} onWheel={onWheel} position={[0, 0.2, 0]}>
        <planeGeometry args={[0.55, 5.2]} />
      </mesh>
      <pointLight position={[0, 0, 0.4]} color="#ffb95a" intensity={done ? 1 : 8} distance={6} />
      {done && (
        <Html position={[0, -1.6, 0.2]} center style={{ width: '14rem', textAlign: 'center', color: '#fff3dc', fontFamily: 'var(--font-title)' }}>
          <p>Félicitations. En 2026, vous n’auriez jamais vu cet écran.</p>
        </Html>
      )}
      <GlassCase position={[0, -2.2, 0]} size={[0.7, 0.5, 0.4]} memory={1}>
        <mesh material={amberMaterial(0.8)}>
          <boxGeometry args={[0.35, 0.02, 0.25]} />
        </mesh>
      </GlassCase>
    </group>
  )
}

function Past() {
  const { year, recordChoice } = useVisit()
  const room = rooms['futur-1'] as MemoryRoom
  const byId = Object.fromEntries(room.archives.map((c) => [c.id, c]))
  return (
    <group>
      <hemisphereLight args={['#c8b8a0', '#1a1410', 0.45]} />
      <CityScreens year={year} />
      <Pedestal position={[0, 0, 2.8]} height={0.85} />
      {/* phone on pedestal: brass frame + dim screen, not a plastic black slab */}
      <mesh position={[0, 1.05, 2.8]} material={surface('brass')}>
        <boxGeometry args={[0.26, 0.44, 0.05]} />
      </mesh>
      <mesh position={[0, 1.05, 2.83]}>
        <planeGeometry args={[0.2, 0.36]} />
        <meshStandardMaterial color="#1a2230" emissive="#5fa8dc" emissiveIntensity={0.35} toneMapped={false} />
      </mesh>
      <Exhibit cartel={byId.mpesa} position={OBJECTS[0].pos} onOpen={() => recordChoice('Messages')}>
        <mesh material={pearlMaterial(1)}><boxGeometry args={[0.18, 0.34, 0.04]} /></mesh>
      </Exhibit>
      <Exhibit cartel={byId.chauffeur} position={OBJECTS[1].pos} onOpen={() => recordChoice('VTC')}>
        <mesh material={surface('brass')}><boxGeometry args={[0.2, 0.08, 0.28]} /></mesh>
      </Exhibit>
      <Exhibit cartel={byId['grand-mere']} position={OBJECTS[3].pos} onOpen={() => recordChoice('Appel vidéo')}>
        <mesh material={darkMaterial()}><boxGeometry args={[0.4, 0.28, 0.03]} /></mesh>
      </Exhibit>
      {/* map on a low stand — was a floating paper plane */}
      <Pedestal position={[OBJECTS[2].pos[0], 0, OBJECTS[2].pos[2]]} height={0.72} />
      <group position={[OBJECTS[2].pos[0], 0.78, OBJECTS[2].pos[2]]} onClick={() => recordChoice('Cartes')}>
        <mesh material={surface('paper')} rotation={[-Math.PI / 2, 0, 0.12]}><planeGeometry args={[0.5, 0.4]} /></mesh>
        <mesh position={[0.05, 0.02, 0]} material={amberMaterial(1)}><sphereGeometry args={[0.03, 8, 8]} /></mesh>
      </group>
      <ScrollRibbon />
    </group>
  )
}

function Future() {
  const room = rooms['futur-1'] as MemoryRoom
  return (
    <group position={[0, 0, FUTURE_LOCAL_Z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={surface('walnut', { tint: '#6a4530' })} receiveShadow>
        <planeGeometry args={[6, 8]} />
      </mesh>
      <Pedestal position={[0, 0, 0]} height={0.9} />
      <mesh position={[0, 1.15, 0]} material={darkMaterial()}>
        <boxGeometry args={[0.24, 0.42, 0.05]} />
      </mesh>
      <Html position={[0, 1.6, 0.1]} center style={{ color: '#e2c28a', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
        C’est fini pour aujourd’hui
      </Html>
      <Exhibit cartel={room.futur[1]} position={[1.6, 0.9, -1.2]}>
        <mesh material={surface('paper')}><boxGeometry args={[0.4, 0.5, 0.02]} /></mesh>
      </Exhibit>
    </group>
  )
}

function MirrorFrag() {
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#99aabb', metalness: 0.9, roughness: 0.15 }), [])
  return (
    <group position={[2.2, 1.1, FUTURE_LOCAL_Z - 1.5]}>
      <mesh material={surface('brass')}><boxGeometry args={[0.55, 0.9, 0.04]} /></mesh>
      <mesh position={[0, 0, 0.03]} material={glass}>
        <planeGeometry args={[0.42, 0.72]} />
      </mesh>
    </group>
  )
}

export default function VieConnectee({ id }: { id: VisitRoom }) {
  return <RoomShell id={id} objects={OBJECTS} past={<Past />} future={<Future />} fragment={<MirrorFrag />} light="night" />
}

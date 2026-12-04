// Room 1 · La Vie connectée: city lights wake year by year; hero is the last scroll into a glass case.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { rooms, type MemoryRoom } from '../../content/rooms'
import type { VisitRoom } from '../../core/progress'
import { Instanced, Pedestal, Plaque, Spotlight, amberMaterial, pearlMaterial } from '../../kit'
import { LampPool } from '../../kit/three/light'
import { surface } from '../../kit/three/surface'
import { useCamera } from '../../museum/camera/store'
import { Exhibit } from './Exhibit'
import { FUTURE_LOCAL_Z, RoomShell } from './RoomShell'
import { useVisit, type RoomObject } from './useRoomVisit'

/** three small exhibits + the hero ribbon (not listed as an object station) */
const OBJECTS: RoomObject[] = [
  { id: 'mpesa', pos: [-2.4, 0.95, 0.6], label: 'M-Pesa' },
  { id: 'chauffeur', pos: [2.2, 0.95, 0.2], label: 'Le support' },
  { id: 'appel', pos: [-2.0, 0.95, -2.8], label: 'L’appel' },
]

/** warm squares in the dark — no facade box */
function CityLights({ year }: { year: number }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(0.18, 0.22), [])
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#1a1410', emissive: '#ffb95a', emissiveIntensity: 0, toneMapped: false }),
    [],
  )
  const positions = useMemo(() => {
    const out: [number, number, number][] = []
    for (let i = 0; i < 36; i++) {
      const col = i % 9
      const row = Math.floor(i / 9)
      out.push([-3.2 + col * 0.8, 1.0 + row * 0.55, -4.4])
    }
    return out
  }, [])
  useFrame(() => {
    const n = Math.max(0, Math.min(36, Math.floor((year - 2006) * 1.8)))
    mat.emissiveIntensity = n > 0 ? (year >= 2020 ? 1.2 : 0.7) : 0
    mat.emissive = new THREE.Color(year >= 2020 ? '#f0c8a0' : '#ffb95a')
  })
  const lit = Math.max(1, Math.min(36, Math.floor((year - 2006) * 1.8) || 1))
  return <Instanced geometry={geo} material={mat} positions={positions.slice(0, lit)} />
}

/** thin glowing strip from ceiling into the case — the unforgettable scroll */
function ScrollRibbon() {
  const [done, setDone] = useState(false)
  const scroll = useRef(0)
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#efe6d2',
        emissive: '#ffe8c0',
        emissiveIntensity: 1.4,
        roughness: 0.45,
        metalness: 0.05,
        toneMapped: false,
      }),
    [],
  )
  const tube = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 4.2, 0.2),
      new THREE.Vector3(0.12, 3.0, 0.05),
      new THREE.Vector3(-0.08, 1.9, -0.05),
      new THREE.Vector3(0, 1.05, 0),
      new THREE.Vector3(0, 0.72, 0),
    ])
    return new THREE.TubeGeometry(curve, 48, 0.032, 6, false)
  }, [])
  const glass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#c8d8e8',
        transparent: true,
        opacity: 0.12,
        roughness: 0.05,
        metalness: 0.05,
        transmission: 0.85,
        thickness: 0.08,
        depthWrite: false,
      }),
    [],
  )
  useFrame((_, dt) => {
    if (done) {
      mat.emissiveIntensity = 0.25
      return
    }
    scroll.current += dt * 0.4
    mat.emissiveIntensity = 1.1 + Math.sin(scroll.current) * 0.25
  })
  const onWheel = (e: { deltaY: number; stopPropagation: () => void }) => {
    e.stopPropagation()
    if (done) return
    scroll.current += Math.abs(e.deltaY) * 0.004
    if (scroll.current > 14) {
      setDone(true)
      useCamera.getState().walkPose({ eye: [0.35, 1.45, -4.8], look: [0, 0.75, -7.2], lens: 40 }, { seconds: 2.2, ease: 'drift' })
    }
  }
  return (
    <group>
      <mesh geometry={tube} material={mat} onWheel={onWheel} />
      <LampPool position={[0.2, 3.5, 0.5]} target={[0, 0.75, 0]} intensity={85} angle={0.32} castShadow radius={1.6} />
      <Spotlight position={[0, 4.4, 0.6]} target={[0, 0.8, 0]} intensity={38} angle={0.3} />
      {/* clear glass case with a warm light inside (kit GlassCase was opaque blue) */}
      <Pedestal height={0.55} />
      <group position={[0, 0.85, 0]}>
        <mesh material={surface('brass')}>
          <boxGeometry args={[0.78, 0.04, 0.48]} />
        </mesh>
        <mesh position={[0, 0.28, 0]} material={glass}>
          <boxGeometry args={[0.72, 0.5, 0.42]} />
        </mesh>
        <mesh position={[0, 0.52, 0]} material={surface('brass')}>
          <boxGeometry args={[0.78, 0.03, 0.48]} />
        </mesh>
        <mesh position={[0, 0.08, 0]} material={amberMaterial(0.9)}>
          <boxGeometry args={[0.3, 0.02, 0.2]} />
        </mesh>
        <pointLight position={[0, 0.2, 0]} color="#ffc090" intensity={done ? 1.5 : 6} distance={1.4} decay={2} />
      </group>
      {done && <Plaque position={[0, 1.55, 0.15]} title="Félicitations" text="En 2026, vous n’auriez jamais vu cet écran." width={0.85} />}
      <pointLight position={[0, 1.3, 0.3]} color="#ffc090" intensity={done ? 2 : 8} distance={4} decay={2} />
    </group>
  )
}

function Past() {
  const { year, recordChoice } = useVisit()
  const room = rooms['futur-1'] as MemoryRoom
  const byId = Object.fromEntries(room.archives.map((c) => [c.id, c]))
  return (
    <group>
      <CityLights year={year} />
      <ScrollRibbon />
      <Pedestal position={[-2.4, 0, 0.6]} height={0.72} />
      <Exhibit cartel={byId.mpesa} position={OBJECTS[0].pos} onOpen={() => recordChoice('Messages')}>
        <mesh material={pearlMaterial(1)}>
          <boxGeometry args={[0.16, 0.3, 0.04]} />
        </mesh>
      </Exhibit>
      <Pedestal position={[2.2, 0, 0.2]} height={0.72} />
      <Exhibit cartel={byId.chauffeur} position={OBJECTS[1].pos} onOpen={() => recordChoice('VTC')}>
        <mesh material={surface('brass')}>
          <boxGeometry args={[0.18, 0.07, 0.24]} />
        </mesh>
      </Exhibit>
      <Pedestal position={[-2.0, 0, -2.8]} height={0.72} />
      <Exhibit cartel={byId['grand-mere']} position={OBJECTS[2].pos} onOpen={() => recordChoice('Appel vidéo')}>
        <mesh material={surface('walnut', { tint: '#3a2618' })}>
          <boxGeometry args={[0.36, 0.26, 0.03]} />
        </mesh>
      </Exhibit>
    </group>
  )
}

function Future() {
  const room = rooms['futur-1'] as MemoryRoom
  return (
    <group position={[0, 0, FUTURE_LOCAL_Z]}>
      <Pedestal position={[0, 0, 0]} height={0.85} />
      <mesh position={[0, 1.05, 0]} material={surface('brass')}>
        <boxGeometry args={[0.22, 0.4, 0.04]} />
      </mesh>
      <Plaque position={[0, 1.55, 0.08]} title="C’est fini pour aujourd’hui" width={0.7} />
      <LampPool position={[0.3, 3.2, 0.5]} target={[0, 1.0, 0]} intensity={55} angle={0.4} />
      <Exhibit cartel={room.futur[1]} position={[1.8, 0.9, -1.0]}>
        <mesh material={surface('paper')}>
          <boxGeometry args={[0.35, 0.45, 0.02]} />
        </mesh>
      </Exhibit>
    </group>
  )
}

function MirrorFrag() {
  return (
    <group position={[2.0, 1.05, FUTURE_LOCAL_Z - 1.2]}>
      <mesh material={surface('brass')}>
        <boxGeometry args={[0.5, 0.8, 0.04]} />
      </mesh>
      <mesh position={[0, 0, 0.03]} material={surface('paper', { tint: '#99aabb' })}>
        <planeGeometry args={[0.38, 0.65]} />
      </mesh>
    </group>
  )
}

export default function VieConnectee({ id }: { id: VisitRoom }) {
  return <RoomShell id={id} objects={OBJECTS} past={<Past />} future={<Future />} fragment={<MirrorFrag />} light="night" />
}

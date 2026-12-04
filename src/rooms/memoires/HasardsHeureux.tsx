// Room 5 · Les Hasards heureux: a cabinet of drawers lighting year by year (the hero).
import { create } from 'zustand'
import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { rooms, type MemoryRoom } from '../../content/rooms'
import type { VisitRoom } from '../../core/progress'
import { Instanced, Pedestal, Plaque, Spotlight, pearlMaterial } from '../../kit'
import { LampPool } from '../../kit/three/light'
import { surface } from '../../kit/three/surface'
import { useCamera } from '../../museum/camera/store'
import { Exhibit } from './Exhibit'
import { FUTURE_LOCAL_Z, RoomShell } from './RoomShell'
import { useVisit, type RoomObject } from './useRoomVisit'

/** which drawer is asking — answered from the paper card in RoomOverlay */
export const useDrawerAsk = create<{
  id: string | null
  label: string
  ask: (id: string, label: string, onConfirm: () => void) => void
  confirm: () => void
  clear: () => void
  _onConfirm: (() => void) | null
}>((set, get) => ({
  id: null,
  label: '',
  _onConfirm: null,
  ask: (id, label, onConfirm) => set({ id, label, _onConfirm: onConfirm }),
  confirm: () => {
    const fn = get()._onConfirm
    if (fn) fn()
    set({ id: null, label: '', _onConfirm: null })
  },
  clear: () => set({ id: null, label: '', _onConfirm: null }),
}))

const DRAWERS = [
  { id: 'whatsapp', year: 2009, label: 'WhatsApp' },
  { id: 'instagram', year: 2010, label: 'Instagram' },
  { id: 'alexnet', year: 2012, label: 'AlexNet' },
]

const OBJECTS: RoomObject[] = [
  { id: 'whatsapp', pos: [-2.8, 1.05, 1.6], label: 'WhatsApp' },
  { id: 'instagram', pos: [2.8, 1.05, 1.6], label: 'Instagram' },
  { id: 'alexnet', pos: [-2.8, 1.05, -0.4], label: 'AlexNet' },
]

function DrawerWall({ year }: { year: number }) {
  const geo = useMemo(() => new THREE.BoxGeometry(0.42, 0.28, 0.34), [])
  const darkMat = useMemo(() => surface('walnut', { tint: '#2a1c12' }), [])
  const litMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#4a3020',
        emissive: '#ff9a40',
        emissiveIntensity: 0.55,
        roughness: 0.5,
        metalness: 0.2,
        toneMapped: false,
      }),
    [],
  )
  const positions = useMemo(() => {
    const out: [number, number, number][] = []
    for (let i = 0; i < 60; i++) {
      const col = i % 10
      const row = Math.floor(i / 10)
      out.push([-3.24 + col * 0.72, 0.48 + row * 0.4, 0.12])
    }
    return out
  }, [])
  const litN = Math.max(1, Math.min(60, year - 2005))
  const litPos = positions.slice(0, litN)
  const darkPos = positions.slice(litN)
  return (
    <group position={[0, 0, 0.2]}>
      {/* frame: readable walnut cabinet in the fog */}
      <mesh position={[0, 1.5, -0.2]} material={surface('walnut', { tint: '#3a2618' })} castShadow>
        <boxGeometry args={[7.6, 2.9, 0.22]} />
      </mesh>
      <mesh position={[0, 0.04, 0.1]} material={surface('walnut', { tint: '#2a1c12' })}>
        <boxGeometry args={[7.7, 0.1, 0.6]} />
      </mesh>
      <mesh position={[0, 2.95, 0.1]} material={surface('walnut', { tint: '#3a2618' })}>
        <boxGeometry args={[7.7, 0.1, 0.55]} />
      </mesh>
      {([-3.8, 3.8] as const).map((x) => (
        <mesh key={x} position={[x, 1.5, 0.1]} material={surface('walnut', { tint: '#3a2618' })}>
          <boxGeometry args={[0.12, 2.9, 0.55]} />
        </mesh>
      ))}
      {/* all 60 drawers present; year lights them one by one */}
      {darkPos.length > 0 && <Instanced geometry={geo} material={darkMat} positions={darkPos} />}
      <Instanced geometry={geo} material={litMat} positions={litPos} />
      {litPos.map((p, i) => (
        <pointLight key={i} position={[p[0], p[1], p[2] + 0.28]} color="#ffb95a" intensity={0.7} distance={1.0} decay={2} />
      ))}
      <LampPool position={[0, 3.6, 2.8]} target={[0, 1.5, 0.2]} intensity={110} angle={0.42} castShadow radius={2.6} />
      <Spotlight position={[0, 4.4, 3.2]} target={[0, 1.5, 0.2]} intensity={55} angle={0.38} color="#ffd9a8" />
    </group>
  )
}

function GuessDrawer({ archiveId, pos, openYear, label }: { archiveId: string; pos: [number, number, number]; openYear: number; label: string }) {
  const { year, recordChoice } = useVisit()
  const asking = useDrawerAsk((s) => s.id === archiveId)
  const [open, setOpen] = useState(false)
  const cartel = (rooms['passe-1'] as MemoryRoom).archives.find((c) => c.id === archiveId)!
  const ready = year >= openYear

  return (
    <group position={pos}>
      <mesh
        position={[0, 0, open && ready ? 0.22 : 0]}
        material={surface('walnut', { tint: asking ? '#6a4a30' : '#4a3020' })}
        onClick={(e) => {
          e.stopPropagation()
          if (!ready || open) return
          useDrawerAsk.getState().ask(archiveId, label, () => {
            setOpen(true)
            recordChoice(archiveId)
            useCamera.getState().walkPose(
              { eye: [pos[0] * 0.2, 1.4, pos[2] - 5.0], look: [pos[0], 1.05, pos[2] - 7], lens: 45 },
              { seconds: 1.1, ease: 'drift' },
            )
          })
        }}
      >
        <boxGeometry args={[0.42, 0.3, 0.34]} />
      </mesh>
      {open && (
        <Exhibit cartel={cartel} position={[0, 0, 0.4]}>
          <mesh material={pearlMaterial(1)}>
            <boxGeometry args={[0.16, 0.12, 0.04]} />
          </mesh>
        </Exhibit>
      )}
    </group>
  )
}

function Past() {
  const { year } = useVisit()
  return (
    <group>
      <DrawerWall year={year} />
      {DRAWERS.map((d, i) => (
        <group key={d.id}>
          <Pedestal position={[OBJECTS[i].pos[0], 0, OBJECTS[i].pos[2]]} height={0.72} />
          <GuessDrawer archiveId={d.id} pos={OBJECTS[i].pos} openYear={d.year} label={d.label} />
        </group>
      ))}
    </group>
  )
}

function Future() {
  const room = rooms['passe-1'] as MemoryRoom
  return (
    <group position={[0, 0, FUTURE_LOCAL_Z]}>
      {[
        { x: -1.1, title: '2031 · 4 h', text: 'Nuit de l’Info' },
        { x: 1.1, title: 'Linéaire A', text: 'Un bug utile' },
      ].map((c) => (
        <group key={c.x} position={[c.x, 0, 0]}>
          <mesh position={[0, 0.4, 0]} material={surface('walnut', { tint: '#3a2618' })} castShadow>
            <boxGeometry args={[0.95, 0.8, 0.6]} />
          </mesh>
          <Plaque position={[0, 1.0, 0.32]} title={c.title} text={c.text} width={0.5} />
        </group>
      ))}
      <Pedestal position={[0, 0, -1.5]} height={0.7} />
      <Exhibit cartel={room.futur[0]} position={[0, 0.9, -1.5]}>
        <mesh material={surface('paper')}>
          <boxGeometry args={[0.32, 0.4, 0.02]} />
        </mesh>
      </Exhibit>
    </group>
  )
}

function BadgeFrag() {
  return (
    <group position={[1.5, 1.0, FUTURE_LOCAL_Z + 0.7]} rotation={[0, -0.3, 0]}>
      <mesh material={surface('brass')}>
        <cylinderGeometry args={[0.1, 0.1, 0.02, 20]} />
      </mesh>
      <Plaque position={[0, 0.22, 0]} title="Nuit de l’Info 2031" width={0.45} />
    </group>
  )
}

export default function HasardsHeureux({ id }: { id: VisitRoom }) {
  // clear ask state when leaving the room
  useEffect(() => () => useDrawerAsk.getState().clear(), [])
  return <RoomShell id={id} objects={OBJECTS} past={<Past />} future={<Future />} fragment={<BadgeFrag />} light="night" />
}

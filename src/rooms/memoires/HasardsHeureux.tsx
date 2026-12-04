// Room 5 · Les Hasards heureux: wall of drawers lighting year by year (the hero).
import { Html } from '@react-three/drei'
import { useMemo, useState } from 'react'
import { rooms, type MemoryRoom } from '../../content/rooms'
import type { VisitRoom } from '../../core/progress'
import { Instanced, Pedestal, Plaque, Spotlight, pearlMaterial } from '../../kit'
import { LampPool } from '../../kit/three/light'
import { surface } from '../../kit/three/surface'
import { useCamera } from '../../museum/camera/store'
import { Exhibit } from './Exhibit'
import { FUTURE_LOCAL_Z, RoomShell } from './RoomShell'
import { useVisit, type RoomObject } from './useRoomVisit'
import * as THREE from 'three'

const DRAWERS = [
  { id: 'whatsapp', year: 2009, label: 'WhatsApp' },
  { id: 'instagram', year: 2010, label: 'Instagram' },
  { id: 'alexnet', year: 2012, label: 'AlexNet' },
]

const OBJECTS: RoomObject[] = DRAWERS.map((d, i) => ({
  id: d.id,
  pos: [((i % 2) * 2 - 1) * 2.0, 1.05, 1.2 - Math.floor(i / 2) * 2.0] as [number, number, number],
  label: d.label,
}))

function DrawerWall({ year }: { year: number }) {
  const geo = useMemo(() => new THREE.BoxGeometry(0.4, 0.26, 0.34), [])
  const closed = useMemo(() => surface('walnut', { tint: '#4a3020' }), [])
  const positions = useMemo(() => {
    const out: [number, number, number][] = []
    for (let i = 0; i < 48; i++) {
      const col = i % 8
      const row = Math.floor(i / 8)
      out.push([-2.8 + col * 0.8, 0.55 + row * 0.38, -4.35])
    }
    return out
  }, [])
  const lit = Math.max(1, Math.min(48, year - 2005))
  return (
    <group>
      <mesh position={[0, 1.5, -4.6]} material={surface('walnut', { tint: '#3a2618' })} castShadow>
        <boxGeometry args={[6.8, 2.7, 0.16]} />
      </mesh>
      <mesh position={[0, 0.06, -4.3]} material={surface('walnut', { tint: '#2e1e14' })}>
        <boxGeometry args={[7.0, 0.14, 0.6]} />
      </mesh>
      <Instanced geometry={geo} material={closed} positions={positions.slice(0, lit)} />
      {positions.slice(0, lit).map((p, i) =>
        i % 6 === 0 ? <pointLight key={i} position={[p[0], p[1], p[2] + 0.3]} color="#ffb95a" intensity={0.7} distance={1.3} /> : null,
      )}
      <LampPool position={[0, 3.6, -2.5]} target={[0, 1.4, -4.3]} intensity={85} angle={0.4} castShadow radius={2.4} />
      <Spotlight position={[0, 4.2, -2]} target={[0, 1.5, -4.3]} intensity={40} angle={0.35} />
    </group>
  )
}

function GuessDrawer({ archiveId, pos, openYear }: { archiveId: string; pos: [number, number, number]; openYear: number }) {
  const { year, recordChoice } = useVisit()
  const [open, setOpen] = useState(false)
  const [ask, setAsk] = useState(false)
  const cartel = (rooms['passe-1'] as MemoryRoom).archives.find((c) => c.id === archiveId)!
  const ready = year >= openYear
  return (
    <group position={pos}>
      <mesh
        position={[0, 0, open && ready ? 0.2 : 0]}
        material={surface('walnut')}
        onClick={(e) => {
          e.stopPropagation()
          if (!ready) return
          if (!open) setAsk(true)
        }}
      >
        <boxGeometry args={[0.45, 0.32, 0.36]} />
      </mesh>
      {ask && !open && (
        <Html position={[0, 0.45, 0.25]} center style={{ width: '10rem', background: '#0c0e12ee', padding: '0.45rem' }}>
          <p style={{ color: '#fff3dc', margin: 0, fontSize: '0.8rem' }}>À quoi ça servait, au départ ?</p>
          <button
            type="button"
            className="p-btn"
            onClick={() => {
              setOpen(true)
              setAsk(false)
              recordChoice(archiveId)
              useCamera.getState().walkPose(
                { eye: [pos[0] * 0.25, 1.4, pos[2] - 5.2], look: [pos[0], 1.05, pos[2] - 7], lens: 45 },
                { seconds: 1.2, ease: 'drift' },
              )
            }}
          >
            Ouvrir
          </button>
        </Html>
      )}
      {open && (
        <Exhibit cartel={cartel} position={[0, 0, 0.4]}>
          <mesh material={pearlMaterial(1)}>
            <boxGeometry args={[0.18, 0.14, 0.04]} />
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
          <GuessDrawer archiveId={d.id} pos={OBJECTS[i].pos} openYear={d.year} />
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
          <mesh position={[0, 0.42, 0]} material={surface('walnut', { tint: '#3a2618' })} castShadow>
            <boxGeometry args={[1.0, 0.85, 0.65]} />
          </mesh>
          <Plaque position={[0, 1.05, 0.35]} title={c.title} text={c.text} width={0.55} />
        </group>
      ))}
      <Pedestal position={[0, 0, -1.6]} height={0.7} />
      <Exhibit cartel={room.futur[0]} position={[0, 0.9, -1.6]}>
        <mesh material={surface('paper')}>
          <boxGeometry args={[0.35, 0.45, 0.02]} />
        </mesh>
      </Exhibit>
    </group>
  )
}

function BadgeFrag() {
  return (
    <group position={[1.6, 1.0, FUTURE_LOCAL_Z + 0.8]} rotation={[0, -0.35, 0]}>
      <mesh material={surface('brass')}>
        <cylinderGeometry args={[0.11, 0.11, 0.02, 20]} />
      </mesh>
      <Plaque position={[0, 0.25, 0]} title="Nuit de l’Info 2031" width={0.5} />
    </group>
  )
}

export default function HasardsHeureux({ id }: { id: VisitRoom }) {
  return <RoomShell id={id} objects={OBJECTS} past={<Past />} future={<Future />} fragment={<BadgeFrag />} light="night" />
}

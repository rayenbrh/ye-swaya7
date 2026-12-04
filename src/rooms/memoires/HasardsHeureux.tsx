// Room 5 · Les Hasards heureux (passe-1): a wall of drawers that wake with the years.
import { Html } from '@react-three/drei'
import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { rooms, type MemoryRoom } from '../../content/rooms'
import type { VisitRoom } from '../../core/progress'
import { Instanced, Pedestal, pearlMaterial } from '../../kit'
import { surface } from '../../kit/three/surface'
import { useCamera } from '../../museum/camera/store'
import { Exhibit } from './Exhibit'
import { FUTURE_LOCAL_Z, RoomShell } from './RoomShell'
import { useVisit, type RoomObject } from './useRoomVisit'

const DRAWERS = [
  { id: 'whatsapp', year: 2009, label: 'WhatsApp', guess: 'Un statut' },
  { id: 'instagram', year: 2010, label: 'Instagram', guess: 'Une photo' },
  { id: 'alexnet', year: 2012, label: 'AlexNet', guess: 'Jouer' },
  { id: 'voorwerp', year: 2007, label: 'Galaxy Zoo', guess: 'Classer' },
]

const OBJECTS: RoomObject[] = DRAWERS.map((d, i) => ({
  id: d.id,
  pos: [((i % 2) * 2 - 1) * 2.0, 1.1, 1.5 - Math.floor(i / 2) * 2.2] as [number, number, number],
  label: d.label,
}))

function DrawerWall({ year }: { year: number }) {
  const geo = useMemo(() => new THREE.BoxGeometry(0.42, 0.28, 0.38), [])
  const closed = useMemo(() => surface('walnut', { tint: '#4a3020' }), [])
  const positions = useMemo(() => {
    const out: [number, number, number][] = []
    for (let i = 0; i < 60; i++) {
      const col = i % 10
      const row = Math.floor(i / 10)
      // drawers sit inside a cabinet carcass (not floating in the void)
      out.push([-3.24 + col * 0.72, 0.55 + row * 0.4, -4.45])
    }
    return out
  }, [])
  const lit = Math.max(1, Math.min(60, year - 2005))
  return (
    <group>
      <mesh position={[0, 1.55, -4.72]} material={surface('walnut', { tint: '#3a2618' })} castShadow receiveShadow>
        <boxGeometry args={[7.4, 2.9, 0.2]} />
      </mesh>
      <mesh position={[0, 0.08, -4.4]} material={surface('walnut', { tint: '#2e1e14' })} receiveShadow>
        <boxGeometry args={[7.5, 0.16, 0.7]} />
      </mesh>
      <mesh position={[0, 3.05, -4.4]} material={surface('walnut', { tint: '#3a2618' })}>
        <boxGeometry args={[7.5, 0.12, 0.55]} />
      </mesh>
      {([-3.7, 3.7] as const).map((x) => (
        <mesh key={x} position={[x, 1.55, -4.4]} material={surface('walnut', { tint: '#3a2618' })}>
          <boxGeometry args={[0.12, 2.9, 0.55]} />
        </mesh>
      ))}
      <Instanced geometry={geo} material={closed} positions={positions.slice(0, lit)} />
      {positions.slice(0, lit).map((p, i) =>
        i % 7 === 0 ? (
          <pointLight key={i} position={[p[0], p[1], p[2] + 0.35]} color="#ffb95a" intensity={0.9} distance={1.5} />
        ) : null,
      )}
    </group>
  )
}

function GuessDrawer({
  archiveId,
  pos,
  openYear,
}: {
  archiveId: string
  pos: [number, number, number]
  openYear: number
}) {
  const { year, recordChoice } = useVisit()
  const [open, setOpen] = useState(false)
  const [ask, setAsk] = useState(false)
  const cartel = (rooms['passe-1'] as MemoryRoom).archives.find((c) => c.id === archiveId)!
  const ready = year >= openYear
  return (
    <group position={pos}>
      <mesh
        position={[0, 0, open && ready ? 0.25 : 0]}
        material={surface('walnut')}
        onClick={(e) => {
          e.stopPropagation()
          if (!ready) return
          if (!open) {
            setAsk(true)
            return
          }
        }}
      >
        <boxGeometry args={[0.5, 0.35, 0.4]} />
      </mesh>
      {ask && !open && (
        <Html position={[0, 0.5, 0.3]} center style={{ width: '11rem', background: '#0c0e12ee', padding: '0.5rem' }}>
          <p style={{ color: '#fff3dc', margin: 0, fontSize: '0.85rem' }}>À quoi ça servait, au départ ?</p>
          <button
            type="button"
            className="p-btn"
            onClick={() => {
              setOpen(true)
              setAsk(false)
              recordChoice(archiveId)
              useCamera.getState().walkPose({ eye: [pos[0] * 0.3, 1.45, pos[2] - 7 + 1.6], look: [pos[0], 1.1, pos[2] - 7], lens: 45 }, { seconds: 1.2, ease: 'drift' })
            }}
          >
            Ouvrir
          </button>
        </Html>
      )}
      {open && (
        <Exhibit cartel={cartel} position={[0, 0, 0.5]}>
          <mesh material={pearlMaterial(1)}>
            <boxGeometry args={[0.2, 0.15, 0.05]} />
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
      <hemisphereLight args={['#c8b8a0', '#1a1410', 0.4]} />
      <DrawerWall year={year} />
      {DRAWERS.map((d, i) => {
        const [x, , z] = OBJECTS[i].pos
        return (
          <group key={d.id}>
            <Pedestal position={[x, 0, z]} height={0.78} />
            <GuessDrawer archiveId={d.id} pos={[x, 0.95, z]} openYear={d.year} />
          </group>
        )
      })}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={surface('brass')}>
        <circleGeometry args={[0.28, 24]} />
      </mesh>
    </group>
  )
}

function Future() {
  const room = rooms['passe-1'] as MemoryRoom
  return (
    <group position={[0, 0, FUTURE_LOCAL_Z]}>
      {[
        { x: -1.2, title: '2031 · 4 h', text: 'Nuit de l’Info' },
        { x: 1.2, title: 'Linéaire A', text: 'Un bug utile' },
      ].map((c) => (
        <group key={c.x} position={[c.x, 0, 0]}>
          <mesh position={[0, 0.45, 0]} material={surface('walnut', { tint: '#3a2618' })} castShadow>
            <boxGeometry args={[1.1, 0.9, 0.7]} />
          </mesh>
          <mesh position={[0, 0.02, 0]} material={surface('walnut', { tint: '#2e1e14' })}>
            <boxGeometry args={[1.2, 0.08, 0.8]} />
          </mesh>
          <Html position={[0, 1.05, 0.4]} center style={{ color: '#c9d3e0', fontSize: '0.8rem', textAlign: 'center', textShadow: '0 1px 4px #000' }}>
            <div>
              {c.title}
              <br />
              {c.text}
            </div>
          </Html>
        </group>
      ))}
      <Pedestal position={[0, 0, -1.8]} height={0.72} />
      <Exhibit cartel={room.futur[0]} position={[0, 0.9, -1.8]}>
        <mesh material={surface('paper')}><boxGeometry args={[0.4, 0.5, 0.02]} /></mesh>
      </Exhibit>
    </group>
  )
}

function BadgeFrag() {
  return (
    <group position={[1.8, 1.0, FUTURE_LOCAL_Z + 1.0]} rotation={[0, -0.4, 0]}>
      <mesh material={surface('brass')}>
        <cylinderGeometry args={[0.12, 0.12, 0.02, 24]} />
      </mesh>
      <Html position={[0, 0.2, 0]} center style={{ color: '#ffd59a', fontSize: '0.7rem' }}>
        Nuit de l’Info 2031
      </Html>
    </group>
  )
}

export default function HasardsHeureux({ id }: { id: VisitRoom }) {
  return <RoomShell id={id} objects={OBJECTS} past={<Past />} future={<Future />} fragment={<BadgeFrag />} light="night" />
}

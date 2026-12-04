// Clickable museum object: warm on hover/focus, camera leans in, cartel from rooms.ts.
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import type { Cartel } from '../../content/rooms'
import { sfx } from '../../core/audio'
import { live, useCamera } from '../../museum/camera/store'
import { reaction } from '../../museum/reactions'
import { Stamp } from '../../kit/paper'

/** clicks on the same exhibit in this visit (4 → re-same) */
const clicks = new Map<string, number>()
const isTouch = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches

export function Exhibit({
  cartel,
  position,
  children,
  onOpen,
}: {
  cartel: Cartel
  position: [number, number, number]
  children: ReactNode
  /** first choice for this room (optional) */
  onOpen?: () => void
}) {
  const root = useRef<THREE.Group>(null)
  const [hot, setHot] = useState(false)
  const [open, setOpen] = useState(false)
  const warm = useRef(0)
  const hovered = useRef(false)
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffb95a', emissive: '#ffb95a', emissiveIntensity: 0, transparent: true, opacity: 0.0 }), [])

  useFrame((_, dt) => {
    warm.current = THREE.MathUtils.damp(warm.current, hot || open ? 1 : 0, 6, dt)
    mat.emissiveIntensity = 0.55 * warm.current
    mat.opacity = 0.12 * warm.current
    if (root.current) root.current.scale.setScalar(1 + 0.02 * warm.current)
  })

  const lean = () => {
    const [x, y, z] = position
    useCamera.getState().walkPose(
      { eye: [x * 0.35, 1.45, z + 1.8], look: [x, y + 0.35, z], lens: 48 },
      { seconds: 1.4, ease: 'drift', to: null },
    )
  }

  const openCard = () => {
    setOpen(true)
    onOpen?.()
    sfx('paper')
    lean()
    const n = (clicks.get(cartel.id) ?? 0) + 1
    clicks.set(cartel.id, n)
    if (n === 4) reaction('click-same')
    // on touch, tap stands in for hover
    if (isTouch()) reaction('hover')
  }

  const future = /2046/.test(cartel.mark)

  return (
    <group ref={root} position={position}>
      <group
        onPointerOver={(e) => {
          e.stopPropagation()
          setHot(true)
          document.body.style.cursor = 'pointer'
          if (!isTouch() && !hovered.current) {
            hovered.current = true
            reaction('hover')
          }
        }}
        onPointerOut={() => {
          setHot(false)
          document.body.style.cursor = ''
        }}
        onClick={(e) => {
          e.stopPropagation()
          openCard()
        }}
        onPointerMissed={() => setOpen(false)}
      >
        {children}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat}>
          <circleGeometry args={[0.55, 32]} />
        </mesh>
      </group>
      {/* invisible focus target for keyboard via a station; cartel in HTML */}
      {open && (
        <Html position={[0.9, 1.1, 0]} distanceFactor={8} style={{ pointerEvents: 'auto', width: '16rem' }} zIndexRange={[20, 0]}>
          <article className="cartel p-cartel" style={{ background: '#0a0c10ee', padding: '0.8rem 1rem', borderRadius: 2 }}>
            <Stamp tone={future ? 'blue' : 'red'}>{future ? 'Souvenir de 2046' : 'Archives'}</Stamp>
            <h3 style={{ margin: '0.4rem 0 0.2rem', color: '#fff3dc', fontFamily: 'var(--font-title)', fontWeight: 400 }}>{cartel.title}</h3>
            <p style={{ margin: 0, color: '#e2c28a', fontSize: '0.85rem' }}>
              {cartel.who}, {cartel.year}
            </p>
            <p style={{ margin: '0.5rem 0', color: '#e6e4df', fontSize: '0.92rem', lineHeight: 1.35 }}>{cartel.text}</p>
            {cartel.more && (
              <details>
                <summary style={{ cursor: 'pointer', color: '#c8a266' }}>En savoir plus</summary>
                <p style={{ color: '#c9d3e0', fontSize: '0.88rem' }}>{cartel.more}</p>
              </details>
            )}
            {cartel.source && (
              <p style={{ fontSize: '0.75rem' }}>
                <a href={cartel.source.url} target="_blank" rel="noreferrer">
                  {cartel.source.title}
                </a>
              </p>
            )}
            <button type="button" className="p-link" onClick={() => { setOpen(false); useCamera.getState().walkPose({ eye: live.eye, look: live.look, lens: live.lens }, { seconds: 0.8 }) }}>
              Fermer
            </button>
          </article>
        </Html>
      )}
    </group>
  )
}

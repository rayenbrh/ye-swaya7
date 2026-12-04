// Brass time rail, 2006–2026: a real range input under a drawn skin, low in the frame.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Html } from '@react-three/drei'
import { entryOf, type VisitRoom } from '../../core/progress'
import { useProgress } from '../../core/store'
import { sfx } from '../../core/audio'
import { reaction } from '../../museum/reactions'

const MIN = 2006
const MAX = 2026

export function TimeRail({
  room,
  year,
  onYear,
}: {
  room: VisitRoom
  year: number
  onYear: (y: number) => void
}) {
  const [smooth, setSmooth] = useState(year)
  const dragging = useRef(false)
  const last = useRef({ y: year, t: performance.now() })
  const recorded = useRef(false)
  const choice = entryOf(room)!.choice

  useEffect(() => {
    if (!dragging.current) setSmooth(year)
  }, [year])

  const commit = (y: number) => {
    const rounded = Math.round(y)
    onYear(rounded)
    setSmooth(y)
    // first stop: Santé records the year for the office; every room ticks
    if (!recorded.current && !dragging.current) {
      recorded.current = true
      if (choice === 'year') useProgress.getState().choose('year', String(rounded))
    }
  }

  const onInput = (raw: number) => {
    const now = performance.now()
    const dt = Math.max(0.016, (now - last.current.t) / 1000)
    const delta = raw - last.current.y
    const speed = Math.abs(delta) / dt
    last.current = { y: raw, t: now }
    // catch up faster when the visitor drags quickly
    const k = Math.min(1, 0.18 + speed * 0.02)
    setSmooth((s) => s + (raw - s) * k)
    onYear(raw)
    if (speed > 8) reaction('fast')
    if (delta < -0.15) reaction('back')
  }

  const stop = (raw: number) => {
    dragging.current = false
    const rounded = Math.round(raw)
    commit(rounded)
    sfx('tick')
    if (choice === 'year' && !useProgress.getState().p.choices.year) {
      useProgress.getState().choose('year', String(rounded))
      recorded.current = true
    }
  }

  const t = (smooth - MIN) / (MAX - MIN)
  const wide = typeof window !== 'undefined' && window.innerWidth >= 1000
  const skin: CSSProperties = {
    position: 'absolute',
    // beside the room card on a wide screen, above it on a narrow one
    ...(wide
      ? { left: '26rem', right: '5.5rem', bottom: '1.6rem' }
      : { left: '50%', bottom: '9rem', transform: 'translateX(-50%)', width: 'min(36rem, 88vw)' }),
    zIndex: 28,
    pointerEvents: 'auto',
    fontFamily: 'var(--font-body, system-ui)',
  }

  // the year itself is the backdrop of the room: huge, faint, behind everything the eye reads
  const backdrop = (
    <p
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: '9%',
        margin: 0,
        textAlign: 'center',
        fontFamily: 'var(--font-title, Georgia, serif)',
        fontSize: 'clamp(6rem, 24vw, 17rem)',
        lineHeight: 1,
        letterSpacing: '0.04em',
        fontVariantNumeric: 'tabular-nums',
        color: '#ffd9a0',
        opacity: 0.11,
        mixBlendMode: 'screen',
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    >
      {Math.round(smooth)}
    </p>
  )

  const body = (
    <div className="time-rail no-glitch" style={skin} role="group" aria-label="Ligne du temps, 2006 à 2026">
      <div
        aria-hidden="true"
        style={{
          height: '2.2rem',
          borderRadius: '999px',
          background: 'linear-gradient(180deg, #8a6a3a, #3a2814)',
          boxShadow: 'inset 0 1px 0 #c9a06188, 0 2px 10px #000a',
          position: 'relative',
          border: '1px solid #c8a26655',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: `calc(${(t * 100).toFixed(2)}% - 0.7rem)`,
            width: '1.4rem',
            height: '1.4rem',
            marginTop: '-0.7rem',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #ffe2a8, #b8863a 60%, #5a3a14)',
            boxShadow: '0 0 12px #ffb95a88',
            pointerEvents: 'none',
          }}
        />
        <input
          type="range"
          min={MIN}
          max={MAX}
          step={0.02}
          value={smooth}
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={Math.round(smooth)}
          aria-valuetext={`${Math.round(smooth)}`}
          aria-label="Année"
          onPointerDown={() => {
            dragging.current = true
          }}
          onChange={(e) => onInput(Number(e.target.value))}
          onPointerUp={(e) => stop(Number((e.target as HTMLInputElement).value))}
          onKeyUp={(e) => stop(Number((e.target as HTMLInputElement).value))}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            margin: 0,
            opacity: 0.01,
            cursor: 'ew-resize',
          }}
        />
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '0.35rem',
          color: '#e2c28a',
          fontSize: '0.75rem',
          letterSpacing: '0.12em',
        }}
      >
        <span>2006</span>
        <span style={{ color: '#fff3dc', fontVariantNumeric: 'tabular-nums' }}>{Math.round(smooth)}</span>
        <span>2026</span>
      </div>
    </div>
  )

  // DOM inside the 3D scene must go through drei Html, never a react-dom portal
  // pinned to the viewport, not to the room's 3D origin
  return (
    <Html fullscreen calculatePosition={(_el, _cam, size) => [size.width / 2, size.height / 2]} zIndexRange={[28, 0]} style={{ pointerEvents: 'none' }}>
      {backdrop}
      {body}
    </Html>
  )
}

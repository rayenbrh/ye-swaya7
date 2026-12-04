// DOM year rail for painted rooms (same behaviour as TimeRail, without drei Html).
import { useEffect, useRef, useState } from 'react'
import { entryOf, type VisitRoom } from '../core/progress'
import { useProgress } from '../core/store'
import { sfx } from '../core/audio'
import { reaction } from '../museum/reactions'

const MIN = 2006
const MAX = 2026

export function PaintedYearRail({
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

  return (
    <>
      <p className="painted-year" aria-hidden="true">
        <span key={Math.round(smooth)} className="painted-year__n">{Math.round(smooth)}</span>
      </p>
      <div className="painted-rail no-glitch time-rail" role="group" aria-label="Ligne du temps, 2006 à 2026">
        <div className="painted-rail__skin" aria-hidden="true">
          <div className="painted-rail__knob" style={{ left: `calc(${(t * 100).toFixed(2)}% - 0.7rem)` }} />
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
          />
        </div>
        <div className="painted-rail__labels">
          <span>2006</span>
          <span className="painted-rail__now">{Math.round(smooth)}</span>
          <span>2026</span>
        </div>
      </div>
    </>
  )
}

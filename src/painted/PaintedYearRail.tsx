// DOM year rail for painted rooms (same behaviour as TimeRail, without drei Html).
import { useEffect, useRef, useState } from 'react'
import { entryOf, type VisitRoom } from '../core/progress'
import { useProgress } from '../core/store'
import { sfx } from '../core/audio'
import { yearLine } from '../content/years'
import { reaction } from '../museum/reactions'

const MIN = 2006
const MAX = 2026

// the clock: one tick a second at rest, down to one every 70 ms when the years run
const CLOCK_SLOW_MS = 1000
const CLOCK_FAST_MS = 70

const KEY_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -5, PageUp: 5, Home: MIN - MAX, End: MAX - MIN }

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
  const shownYear = Math.round(smooth)
  const speed = useRef(0)
  const clock = useRef(0)

  // the ticking runs while the rail is held, and speeds up with the hand
  const startClock = () => {
    clearTimeout(clock.current)
    const tick = () => {
      sfx('tick')
      speed.current *= 0.6
      clock.current = window.setTimeout(tick, Math.max(CLOCK_FAST_MS, CLOCK_SLOW_MS / (1 + speed.current)))
    }
    clock.current = window.setTimeout(tick, CLOCK_SLOW_MS / 2)
  }
  useEffect(() => () => clearTimeout(clock.current), [])

  // one tick for each year that goes by
  const ticked = useRef(shownYear)
  useEffect(() => {
    if (ticked.current === shownYear) return
    ticked.current = shownYear
    sfx('tick')
  }, [shownYear])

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
    const pace = Math.abs(delta) / dt
    speed.current = Math.max(speed.current, pace)
    last.current = { y: raw, t: now }
    const k = Math.min(1, 0.18 + pace * 0.02)
    setSmooth((s) => s + (raw - s) * k)
    onYear(raw)
    if (pace > 8) reaction('fast')
    if (delta < -0.15) reaction('back')
  }

  const stop = (raw: number) => {
    dragging.current = false
    clearTimeout(clock.current)
    const rounded = Math.round(raw)
    commit(rounded)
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
        <p className="painted-rail__says" key={yearLine(room, shownYear)}>{yearLine(room, shownYear)}</p>
        <div className="painted-rail__skin">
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
            aria-valuetext={`${shownYear}. ${yearLine(room, shownYear)}`}
            aria-label="Année"
            onPointerDown={() => {
              dragging.current = true
              startClock()
            }}
            onPointerCancel={(e) => stop(Number((e.target as HTMLInputElement).value))}
            onKeyDown={(e) => {
              const by = KEY_STEPS[e.key]
              if (by === undefined) return
              e.preventDefault()
              if (by < 0) reaction('back')
              stop(Math.min(MAX, Math.max(MIN, shownYear + by)))
            }}
            onChange={(e) => onInput(Number(e.target.value))}
            onPointerUp={(e) => stop(Number((e.target as HTMLInputElement).value))}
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

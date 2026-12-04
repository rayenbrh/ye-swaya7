// Full-screen painted plate behind the paper overlays. Gradient fallback until images land.
import { useEffect, useState, type CSSProperties } from 'react'
import { isVisitRoom, OFFICE, type Phase, type RoomId, type VisitRoom } from '../core/progress'
import { useProgress, useSettings } from '../core/store'
import { useOfficeStage } from '../museum/Office'
import { ROOM_N, SPACE_TINT, roomImageKey, type SpaceId } from './keys'
import { usePaintedSrc } from './usePaintedSrc'
import { usePaintedYear } from './yearStore'
import { PaintedYearRail } from './PaintedYearRail'

function imageName(space: SpaceId, room: RoomId | null, phase: Phase | null): string {
  if (room && isVisitRoom(room)) {
    const n = ROOM_N[room]
    if (phase === 'past') return roomImageKey(n, 'past')
    return roomImageKey(n, '2046')
  }
  if (room === OFFICE) return 'office'
  if (space === 'galerie') return 'galerie'
  if (space === 'hall') return 'hall'
  return 'exterior'
}

function Gradient({ name }: { name: string }) {
  const [a, b] = SPACE_TINT[name] ?? ['#08060a', '#1a1418']
  return (
    <div
      className="painted-fallback"
      style={{ background: `radial-gradient(ellipse at 50% 40%, ${b} 0%, ${a} 70%)` }}
      aria-hidden="true"
    />
  )
}

function Plate({
  name,
  className,
  style,
  broken,
}: {
  name: string
  className?: string
  style?: CSSProperties
  broken?: boolean
}) {
  const src = usePaintedSrc(name)
  const reduced = useSettings((s) => s.reducedMotion)
  if (!src) return <Gradient name={name} />
  return (
    <div
      className={`painted-plate${broken ? ' is-broken' : ''}${reduced ? ' is-still' : ''}${className ? ` ${className}` : ''}`}
      style={style}
      aria-hidden="true"
    >
      <img src={src} alt="" draggable={false} />
      {broken && (
        <>
          <div className="painted-slice painted-slice--a" style={{ backgroundImage: `url(${src})` }} />
          <div className="painted-slice painted-slice--b" style={{ backgroundImage: `url(${src})` }} />
        </>
      )}
    </div>
  )
}

export function PaintedBackdrop({
  space,
  room,
}: {
  space: SpaceId
  room: RoomId | null
}) {
  const visit = room && isVisitRoom(room) ? room : null
  const phase = useProgress((s) => (visit ? s.p.phases[visit] : 'past'))
  const glitchMode = useProgress((s) => s.p.glitch)
  const reduced = useSettings((s) => s.reducedMotion)
  const year = usePaintedYear((s) => (visit ? s.yearOf(visit) : 2016))
  const officeStage = useOfficeStage()
  const [fade2046, setFade2046] = useState(false)

  const name = imageName(space, room, visit ? phase : null)

  useEffect(() => {
    if (!visit || phase !== 'restored') {
      setFade2046(false)
      return
    }
    setFade2046(false)
    const t = requestAnimationFrame(() => setFade2046(true))
    return () => cancelAnimationFrame(t)
  }, [visit, phase])

  const broken =
    !!visit && (phase === 'glitch' || phase === 'challenge') && glitchMode !== 'arrete' && !reduced

  // past tint: earlier = more sepia / darker; 2026 = full colour
  const pastT = visit && phase === 'past' ? (year - 2006) / 20 : 1
  const pastFilter =
    visit && phase === 'past'
      ? `sepia(${((1 - pastT) * 0.55).toFixed(3)}) brightness(${(0.55 + pastT * 0.45).toFixed(3)}) saturate(${(0.65 + pastT * 0.35).toFixed(3)})`
      : undefined

  const officeClass =
    room === OFFICE
      ? officeStage === 'reveal' || officeStage === 'sealed' || officeStage === 'years'
        ? ' is-office-dark'
        : officeStage === 'office' || officeStage === 'end'
          ? ' is-office-lit'
          : ' is-office-write'
      : ''

  return (
    <div className={`painted-root${officeClass}`} aria-hidden="true">
      {visit && phase === 'restored' ? (
        <>
          <Plate name={roomImageKey(ROOM_N[visit], 'past')} className={`painted-under${fade2046 ? ' is-out' : ''}`} />
          <Plate
            name={roomImageKey(ROOM_N[visit], '2046')}
            className={`painted-over${fade2046 ? ' is-in' : ''}`}
          />
        </>
      ) : (
        <Plate key={name} name={name} broken={broken} style={pastFilter ? { filter: pastFilter } : undefined} />
      )}
      <div className="painted-vignette" />
      <div className="painted-bottom" />
    </div>
  )
}

/** The time rail of a room, outside the hidden picture layer so that the keyboard and screen readers reach it. */
export function PaintedYear({ room }: { room: VisitRoom }) {
  const phase = useProgress((s) => s.p.phases[room])
  const year = usePaintedYear((s) => s.yearOf(room))
  const setYear = usePaintedYear((s) => s.setYear)
  if (phase !== 'past') return null
  return <PaintedYearRail room={room} year={year} onYear={(y) => setYear(room, y)} />
}

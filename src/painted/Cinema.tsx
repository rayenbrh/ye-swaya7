// The film layer over the painted museum: grain and gate weave, a title card at each new place,
// the time tear when 2046 breaks, the light sweep when a memory comes back, letterbox for the big moments.
// Everything is aria-hidden: the real text is already in the page for screen readers.
import { useCallback, useEffect, useRef, useState } from 'react'
import { isVisitRoom, OFFICE, type RoomId } from '../core/progress'
import { useProgress, useSettings } from '../core/store'
import { rooms } from '../content/rooms'
import { useOfficeStage } from '../museum/Office'
import type { SpaceId } from '../museum/spaces'
import { ROOM_N } from './keys'
import { bed, cue } from './cineSound'

type Card = { kicker: string; title: string; years: string }

function cardFor(space: SpaceId, room: RoomId | null): Card | null {
  if (room && isVisitRoom(room)) {
    const r = rooms[room]
    return { kicker: `Salle ${ROOM_N[room]} sur 5`, title: r.title, years: 'year' in r && r.year ? r.year.replace('–', ' — ') : '' }
  }
  if (room === OFFICE) return { kicker: 'Privé', title: 'Le Bureau', years: '2046' }
  if (space === 'hall') return { kicker: 'Musée des réussites de l’Humanité', title: 'Le grand hall', years: '2046' }
  if (space === 'galerie') return { kicker: 'Galerie', title: '20 ans de Nuit de l’Info', years: '2007 — 2031' }
  return null
}

const AMBIENCE = (space: SpaceId, room: RoomId | null) =>
  room && isVisitRoom(room) ? `amb-r${ROOM_N[room]}` : room === OFFICE ? 'amb-office' : space === 'hall' ? 'amb-hall' : space === 'exterior' ? 'amb-exterior' : null

// ---------------------------------------------------------------- title card between places

function TitleCard({ card, quick, onDone }: { card: Card; quick: boolean; onDone: () => void }) {
  useEffect(() => {
    cue('transition')
    const t1 = setTimeout(() => cue('title'), 500)
    const t2 = setTimeout(onDone, quick ? 700 : 3000)
    const skip = () => onDone()
    addEventListener('keydown', skip, { once: true })
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      removeEventListener('keydown', skip)
    }
  }, [onDone, quick])
  return (
    <div className={`cine-card${quick ? ' is-quick' : ''}`} onClick={onDone} aria-hidden="true">
      <div className="cine-bars" />
      <p className="cine-card__kicker">{card.kicker}</p>
      <p className="cine-card__title">{card.title}</p>
      {card.years && <p className="cine-card__years">{card.years}</p>}
    </div>
  )
}

// ---------------------------------------------------------------- 2046 tears open

function TimeTear({ soft, onDone }: { soft: boolean; onDone: () => void }) {
  const [n, setN] = useState(2026)
  useEffect(() => {
    cue('glitch')
    const t0 = performance.now()
    const d = 1600
    let raf = 0
    const run = () => {
      const k = Math.min(1, (performance.now() - t0) / d)
      // the counter races to 2046, stutters, falls back, then lands
      const base = 2026 + Math.round(20 * k * k)
      setN(k < 0.85 && Math.random() < 0.18 ? base - Math.round(Math.random() * 30) : base)
      if (k < 1) raf = requestAnimationFrame(run)
      else setTimeout(onDone, 350)
    }
    raf = requestAnimationFrame(run)
    return () => cancelAnimationFrame(raf)
  }, [onDone])
  return (
    <div className={`cine-tear${soft ? ' is-soft' : ''}`} aria-hidden="true">
      <div className="cine-bars" />
      <div className="cine-tear__scan" />
      <p className="cine-tear__year" data-y={n}>
        {n}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- the memory comes back

function RestoreSweep({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    cue('restore')
    const t = setTimeout(onDone, 2600)
    return () => clearTimeout(t)
  }, [onDone])
  return (
    <div className="cine-restore" aria-hidden="true">
      <div className="cine-restore__sweep" />
      <p className="cine-restore__stamp">
        <span>Souvenir restauré</span>
        <strong>+20 %</strong>
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- the layer

export function Cinema({ space, room }: { space: SpaceId; room: RoomId | null }) {
  const reduced = useSettings((s) => s.reducedMotion)
  const sound = useSettings((s) => s.sound)
  const glitch = useProgress((s) => s.p.glitch)
  const visit = room && isVisitRoom(room) ? room : null
  const phase = useProgress((s) => (visit ? s.p.phases[visit] : null))
  const officeStage = useOfficeStage()

  // title card whenever the place changes (not on the very first exterior frame)
  const place = room ?? space
  const [card, setCard] = useState<Card | null>(null)
  const first = useRef(true)
  useEffect(() => {
    const c = cardFor(space, room)
    if (first.current && space === 'exterior') {
      first.current = false
      return
    }
    first.current = false
    setCard(c)
  }, [place]) // eslint-disable-line react-hooks/exhaustive-deps

  // the tear and the sweep follow the room's phase changes (not a reload into that phase)
  const prev = useRef<{ room: RoomId | null; phase: string | null }>({ room, phase })
  const [tear, setTear] = useState(false)
  const [sweep, setSweep] = useState(false)
  useEffect(() => {
    const was = prev.current
    prev.current = { room, phase }
    if (was.room !== room) return
    if (phase === 'glitch' && was.phase === 'past' && glitch !== 'arrete') setTear(true)
    if (phase === 'restored' && was.phase !== 'restored') setSweep(true)
  }, [room, phase, glitch])

  // sound beds: ambience per place; the reveal is near silence; the end has the music
  useEffect(() => {
    if (!sound) return bed(null)
    if (room === OFFICE && (officeStage === 'reveal' || officeStage === 'sealed')) return bed('reveal')
    if (room === OFFICE && officeStage === 'end') return bed('ending', 'music')
    bed(AMBIENCE(space, room))
  }, [space, room, officeStage, sound])

  const endCard = useCallback(() => setCard(null), [])
  const endTear = useCallback(() => setTear(false), [])
  const endSweep = useCallback(() => setSweep(false), [])
  const letterbox = room === OFFICE && (officeStage === 'reveal' || officeStage === 'office')

  return (
    <>
      <div className={`cine-film${reduced ? ' is-still' : ''}`} aria-hidden="true" />
      <div className={`cine-letterbox${letterbox ? ' is-on' : ''}`} aria-hidden="true" />
      {card && <TitleCard key={place} card={card} quick={reduced} onDone={endCard} />}
      {tear && <TimeTear soft={reduced || glitch === 'doux'} onDone={endTear} />}
      {sweep && <RestoreSweep onDone={endSweep} />}
    </>
  )
}

// The film layer over the painted museum: grain and gate weave, a title card at each new place,
// the time tear when 2046 breaks, the light sweep when a memory comes back, letterbox for the big moments.
// Everything is aria-hidden: the real text is already in the page for screen readers.
import { useCallback, useEffect, useRef, useState } from 'react'
import { isVisitRoom, OFFICE, type RoomId } from '../core/progress'
import { useProgress, useSettings } from '../core/store'
import { duck, themeNote } from '../core/audio'
import { useUi } from '../core/ui'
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

function TimeTear({ soft, health, onDone }: { soft: boolean; health: boolean; onDone: () => void }) {
  const [n, setN] = useState(2026)
  const [stage, setStage] = useState<'hold' | 'break'>('hold')
  useEffect(() => {
    // 600 ms of real silence, nothing moves: then the memory fails
    duck(true)
    let raf = 0
    let end = 0
    const go = setTimeout(() => {
      duck(false)
      setStage('break')
      if (health) {
        end = window.setTimeout(onDone, 3000)
        return
      }
      cue('glitch')
      const t0 = performance.now()
      const d = 2400
      const run = () => {
        const k = Math.min(1, (performance.now() - t0) / d)
        const base = 2026 + Math.round(20 * k * k)
        setN(k < 0.85 && Math.random() < 0.18 ? base - Math.round(Math.random() * 30) : base)
        if (k < 1) raf = requestAnimationFrame(run)
        else end = window.setTimeout(onDone, 500)
      }
      raf = requestAnimationFrame(run)
    }, 600)
    return () => {
      clearTimeout(go)
      clearTimeout(end)
      cancelAnimationFrame(raf)
      duck(false)
    }
  }, [onDone, health])
  if (health) return <div className={`cine-sunfade is-${stage}`} aria-hidden="true" />
  return (
    <div className={`cine-tear is-${stage}${soft ? ' is-soft' : ''}`} aria-hidden="true">
      {stage === 'break' && (
        <>
          <div className="cine-tear__scan" />
          <p className="cine-tear__year" data-y={n}>
            {n}
          </p>
        </>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- the memory comes back

function RestoreSweep({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    cue('restore')
    const t = setTimeout(onDone, 5400)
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
    // the seal keeps the dry office; twenty years is only the clock; the old letter is total silence
    if (room === OFFICE && (officeStage === 'years' || officeStage === 'reveal')) return bed(null)
    if (room === OFFICE && officeStage === 'sealed') return bed('reveal')
    if (room === OFFICE && officeStage === 'end') return bed('ending', 'music')
    bed(AMBIENCE(space, room))
  }, [space, room, officeStage, sound])

  // strong moments: interface steps back, the picture changes colour
  const health = visit === 'passe-2'
  useEffect(() => {
    const b = document.body.classList
    b.toggle('is-strong', tear || sweep)
    b.toggle('is-tearing', tear && !health)
    b.toggle('is-sunfading', tear && health)
    return () => b.remove('is-strong', 'is-tearing', 'is-sunfading')
  }, [tear, sweep, health])

  // the first time in the hall: five doors light up one after the other, one note each.
  // 25 s later, very far, a drawer (planted here, understood in the office)
  const ticketed = useProgress((s) => s.p.ticketed)
  useEffect(() => {
    if (space !== 'hall' || room || !ticketed) return
    if (sessionStorage.getItem('dc:hall-reveal')) return
    sessionStorage.setItem('dc:hall-reveal', '1')
    const ts = [0, 1, 2, 3, 4].map((i) => window.setTimeout(() => themeNote(i, 0.035), 2000 + i * 500))
    ts.push(window.setTimeout(() => cue('drawer', 0.18), 25000))
    return () => ts.forEach(clearTimeout)
  }, [space, room, ticketed])

  useIdleHints(space, visit, phase, !!(card || tear || sweep))

  const endCard = useCallback(() => setCard(null), [])
  const endTear = useCallback(() => setTear(false), [])
  const endSweep = useCallback(() => setSweep(false), [])
  const letterbox = tear || (room === OFFICE && (officeStage === 'years' || officeStage === 'reveal'))

  return (
    <>
      <div className={`cine-film${reduced ? ' is-still' : ''}`} aria-hidden="true" />
      <div className={`cine-letterbox${letterbox ? ' is-on' : ''}`} aria-hidden="true" />
      {card && <TitleCard key={place} card={card} quick={reduced} onDone={endCard} />}
      {tear && <TimeTear soft={reduced || glitch === 'doux'} health={health} onDone={endTear} />}
      {sweep && <RestoreSweep onDone={endSweep} />}
    </>
  )
}

// ---------------------------------------------------------------- hints: light first, then sound, never an arrow
// The clock counts only while the visitor has control: no line being said, no sequence, tab visible.
function useIdleHints(space: SpaceId, visit: RoomId | null, phase: string | null, busy: boolean) {
  const subtitle = useUi((s) => !!s.subtitle)
  const phases = useProgress((s) => s.p.phases)
  useEffect(() => {
    if (busy || subtitle) return
    const clear = () => document.querySelectorAll('.is-hint, .is-hint-2, .is-glint, .is-breathe').forEach((el) => el.classList.remove('is-hint', 'is-hint-2', 'is-glint', 'is-breathe'))
    let idle = 0
    let seen = 0
    const reset = () => {
      idle = 0
      clear()
    }
    const onClick = (e: Event) => {
      if ((e.target as HTMLElement).closest?.('.painted-spot')) seen++
      reset()
    }
    const tick = () => {
      if (document.hidden || document.querySelector('.painted-cartel, input:focus, textarea:focus')) return
      idle++
      if (space === 'hall' && !visit) {
        const doors = [...document.querySelectorAll<HTMLElement>('.painted-door')]
        const next = doors.find((d, i) => i < 5 && !d.classList.contains('is-lit'))
        if (!next) return
        if (idle === 12) next.classList.add('is-hint')
        if (idle === 22) {
          next.classList.add('is-hint-2')
          cue('door-hint', 0.25)
        }
      } else if (visit && (phase === 'past' || phase === 'restored')) {
        const spots = [...document.querySelectorAll<HTMLElement>('.painted-spot')]
        const pick = spots[idle % Math.max(1, spots.length)]
        if (idle === 10 && pick) pick.classList.add('is-glint')
        if (idle === 20 && pick) {
          pick.classList.remove('is-glint')
          void pick.offsetWidth
          pick.classList.add('is-glint')
          cue('paper', 0.2)
        }
        if (phase === 'past' && (idle === 50 || seen >= 3)) document.querySelector('.p-memory__threshold')?.classList.add('is-breathe')
      }
    }
    const iv = window.setInterval(tick, 1000)
    addEventListener('pointerdown', onClick, true)
    addEventListener('keydown', reset, true)
    return () => {
      clearInterval(iv)
      removeEventListener('pointerdown', onClick, true)
      removeEventListener('keydown', reset, true)
      clear()
    }
  }, [space, visit, phase, busy, subtitle, phases])
}

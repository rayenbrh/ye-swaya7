// Three object hotspots per room + a silent fragment after restore.
import { useEffect, useRef, useState } from 'react'
import { entryOf, type VisitRoom } from '../core/progress'
import { rooms, type Cartel, type MemoryRoom } from '../content/rooms'
import { sfx } from '../core/audio'
import { audioguide, speak } from '../core/speak'
import { useProgress } from '../core/store'
import { InkLink, Stamp } from '../kit/paper'
import { reaction } from '../museum/reactions'
import { ROOM_N } from './keys'

/** Rooms where the first object touched is remembered, and waits in the office. */
const REMEMBERS: VisitRoom[] = ['futur-1', 'passe-1']

const HOVER_MS = 1300

/** Percent positions for the three archive objects. */
const SPOTS: Record<1 | 2 | 3 | 4 | 5, { left: string; top: string }[]> = {
  1: [
    { left: '32%', top: '55%' },
    { left: '50%', top: '48%' },
    { left: '68%', top: '55%' },
  ],
  2: [
    { left: '28%', top: '52%' },
    { left: '52%', top: '46%' },
    { left: '74%', top: '54%' },
  ],
  3: [
    { left: '30%', top: '58%' },
    { left: '50%', top: '50%' },
    { left: '70%', top: '58%' },
  ],
  4: [
    { left: '28%', top: '54%' },
    { left: '55%', top: '48%' },
    { left: '72%', top: '56%' },
  ],
  5: [
    { left: '30%', top: '50%' },
    { left: '50%', top: '44%' },
    { left: '70%', top: '50%' },
  ],
}

function CartelCard({ c, onClose }: { c: Cartel; onClose: () => void }) {
  const future = /2046/.test(c.mark)
  const [isLong, setIsLong] = useState(false)
  const close = useRef<HTMLButtonElement>(null)
  // the guide reads the label while it is open (stops when it closes)
  useEffect(() => audioguide(`c-${c.id}`), [c.id])
  useEffect(() => {
    close.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="painted-cartel paper" role="dialog" aria-modal="true" aria-labelledby={`pc-${c.id}`}>
      <Stamp tone={future ? 'blue' : 'red'}>{future ? 'Souvenir de 2046' : 'Archives'}</Stamp>
      <h3 id={`pc-${c.id}`}>{c.title}</h3>
      <p className="painted-cartel__who">
        {c.who}, {c.year}
      </p>
      <p>{c.text}</p>
      {c.more && isLong && <p className="painted-cartel__more">{c.more}</p>}
      {c.source && (
        <p className="painted-cartel__src">
          <a href={c.source.url} target="_blank" rel="noreferrer">
            {c.source.title}
          </a>
        </p>
      )}
      <p className="painted-cartel__actions">
        {c.more && !isLong && (
          <InkLink onClick={() => { setIsLong(true); sfx('paper') }}>En savoir plus</InkLink>
        )}
        <button ref={close} type="button" className="painted-cartel__close" onClick={onClose}>
          Fermer
        </button>
      </p>
    </div>
  )
}

export function PaintedHotspots({ id }: { id: VisitRoom }) {
  const phase = useProgress((s) => s.p.phases[id])
  const found = useProgress((s) => s.p.fragments.includes(entryOf(id)!.fragment))
  const [open, setOpen] = useState<Cartel | null>(null)
  const room = rooms[id] as MemoryRoom
  const n = ROOM_N[id]
  const entry = entryOf(id)!
  const spots = SPOTS[n]
  const list = phase === 'restored' ? room.futur.slice(0, 3) : room.archives.slice(0, 3)

  const opened = useRef<Record<string, number>>({})
  const hover = useRef(0)
  const trigger = useRef<HTMLElement | null>(null)
  useEffect(() => () => clearTimeout(hover.current), [])

  const openObject = (c: Cartel) => {
    clearTimeout(hover.current)
    trigger.current = document.activeElement as HTMLElement | null
    opened.current = { ...opened.current, [c.id]: (opened.current[c.id] ?? 0) + 1 }
    const st = useProgress.getState()
    if (phase === 'past' && REMEMBERS.includes(id) && !st.p.choices[entry.choice]) st.choose(entry.choice, c.title)
    setOpen(c)
    sfx('paper')
    setTimeout(() => sfx('chime'), 260)
  }
  const closeObject = () => {
    if (!open) return
    const times = opened.current[open.id] ?? 0
    setOpen(null)
    trigger.current?.focus()
    reaction(times >= 3 ? 'click-same' : 'object')
  }
  // the mouse stays on an object without touching it
  const onEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    clearTimeout(hover.current)
    hover.current = window.setTimeout(() => reaction('hover'), HOVER_MS)
  }

  // 2046 is coming apart, or the challenge is on: nothing to touch in the picture
  if (phase === 'glitch' || phase === 'challenge') return null

  return (
    <>
      <div className="painted-spots" aria-label="Objets de la salle">
        {list.map((c, i) => (
          <button
            key={c.id}
            type="button"
            className="painted-spot"
            style={{ left: spots[i]?.left ?? '50%', top: spots[i]?.top ?? '50%' }}
            aria-label={c.title}
            onPointerEnter={onEnter}
            onPointerLeave={() => clearTimeout(hover.current)}
            onClick={() => openObject(c)}
          >
            <i aria-hidden="true" />
            <span>{c.title}</span>
          </button>
        ))}
        {phase === 'restored' && !found && (
          <button
            type="button"
            className="painted-spot painted-spot--frag"
            style={{ left: '78%', top: '72%' }}
            aria-label="Un petit objet"
            onClick={() => {
              useProgress.getState().fragment(entry.fragment)
              sfx('paper')
              void speak(`r${n}-frag`).then(() => reaction('fragment'))
            }}
          >
            <i aria-hidden="true" />
          </button>
        )}
      </div>
      {open && (
        <div className="painted-cartel-wrap">
          <CartelCard c={open} onClose={closeObject} />
        </div>
      )}
    </>
  )
}

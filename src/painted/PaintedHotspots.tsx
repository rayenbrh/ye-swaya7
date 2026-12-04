// Three object hotspots per room + a silent fragment after restore.
import { useEffect, useState } from 'react'
import { entryOf, type VisitRoom } from '../core/progress'
import { rooms, type Cartel, type MemoryRoom } from '../content/rooms'
import { sfx } from '../core/audio'
import { audioguide, speak } from '../core/speak'
import { useProgress } from '../core/store'
import { Stamp } from '../kit/paper'
import { ROOM_N } from './keys'
import { painted } from './mode'

/** First exhibit choice values (same as 3D Exhibit onOpen). */
const FIRST_CHOICE: Partial<Record<VisitRoom, string>> = {
  'futur-1': 'Messages',
  'passe-3': 'pour,pourquoi,pourtant',
  'passe-1': 'whatsapp',
}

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
  // the guide reads the label while it is open (stops when it closes)
  useEffect(() => audioguide(`c-${c.id}`), [c.id])
  return (
    <div className="painted-cartel paper" role="dialog" aria-labelledby={`pc-${c.id}`}>
      <Stamp tone={future ? 'blue' : 'red'}>{future ? 'Souvenir de 2046' : 'Archives'}</Stamp>
      <h3 id={`pc-${c.id}`}>{c.title}</h3>
      <p className="painted-cartel__who">
        {c.who}, {c.year}
      </p>
      <p>{c.text}</p>
      {c.source && (
        <p className="painted-cartel__src">
          <a href={c.source.url} target="_blank" rel="noreferrer">
            {c.source.title}
          </a>
        </p>
      )}
      <button type="button" className="painted-cartel__close" onClick={onClose}>
        Fermer
      </button>
    </div>
  )
}

export function PaintedHotspots({ id }: { id: VisitRoom }) {
  const phase = useProgress((s) => s.p.phases[id])
  const found = useProgress((s) => s.p.fragments.includes(entryOf(id)!.fragment))
  const [open, setOpen] = useState<Cartel | null>(null)
  if (!painted()) return null
  const room = rooms[id] as MemoryRoom
  const n = ROOM_N[id]
  const entry = entryOf(id)!
  const spots = SPOTS[n]
  const list = phase === 'restored' ? room.futur.slice(0, 3) : room.archives.slice(0, 3)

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
            onClick={() => {
              if (i === 0 && phase === 'past' && FIRST_CHOICE[id] && !useProgress.getState().p.choices[entry.choice]) {
                useProgress.getState().choose(entry.choice, FIRST_CHOICE[id]!)
              }
              setOpen(c)
              sfx('paper')
            }}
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
              void speak(`r${n}-frag`)
            }}
          >
            <i aria-hidden="true" />
          </button>
        )}
      </div>
      {open && (
        <div className="painted-cartel-wrap">
          <CartelCard c={open} onClose={() => setOpen(null)} />
        </div>
      )}
    </>
  )
}

// The opening, painted version. Black. One second of nothing. One nerve lights up and draws a line across the
// dark; its light finds the title as if it was always there. Then one sentence, where two words forget
// themselves and come back. « Entrer dans le musée » arrives last. The browser forbids sound before the first
// click, so all of this works in silence; the click opens the sound, and the line of light rushes to the centre
// and becomes the glow of the museum door (the first cut).
import { useEffect, useRef, useState } from 'react'
import { sfx, startHeartbeat } from '../core/audio'
import { navigate } from '../core/router'
import { useProgress, useSettings } from '../core/store'

const WORDS = 'Vous avez visité un musée en 2046. Vous êtes en train de l’oublier.'.split(' ')
const FORGET = new Set([3, 4]) // « un musée » dims and comes back: you are already forgetting

export function PaintedOpening({ onStart }: { onStart: (sound: boolean) => void }) {
  const calm = useSettings((s) => s.reducedMotion)
  const [ready, setReady] = useState(false)
  const [going, setGoing] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    ref.current?.focus()
    const t = setTimeout(() => setReady(true), calm ? 300 : 5600)
    return () => clearTimeout(t)
  }, [calm])

  const go = (sound: boolean) => {
    if (going) return
    setGoing(true)
    // sound must open inside the click (browser rule): lamp switch now, heartbeat right after
    useSettings.getState().set({ sound })
    if (sound) {
      sfx('filament')
      setTimeout(startHeartbeat, 200)
    }
    // the line rushes to the centre (900 ms), then the cut: the door light of the exterior
    setTimeout(
      () => {
        useProgress.getState().hear('intro:done')
        document.body.classList.add('is-arriving')
        setTimeout(() => document.body.classList.remove('is-arriving'), 5200)
        onStart(sound)
      },
      calm ? 150 : 900,
    )
  }

  return (
    <div
      ref={ref}
      className={`popen no-glitch${ready ? ' is-ready' : ''}${going ? ' is-going' : ''}${calm ? ' is-calm' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="popen-title"
      tabIndex={-1}
      // one click before the end shows everything at once; after it, a click enters
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a, button')) return
        if (!ready) setReady(true)
        else go(true)
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        if ((e.target as HTMLElement).tagName === 'A') return
        e.preventDefault()
        if (!ready) setReady(true)
        else go(true)
      }}
    >
      <svg className="popen__nerve" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-10 70 C 120 40, 210 95, 330 62 S 520 30, 640 66 S 860 88, 1010 50" />
      </svg>
      <h1 id="popen-title" className="popen__title">Dernier Croissant</h1>
      <p className="popen__line">
        {WORDS.map((w, i) => (
          <span key={i} className={FORGET.has(i) ? 'is-forgetting' : undefined} style={{ ['--i' as string]: i }}>
            {w}{' '}
          </span>
        ))}
      </p>
      <button type="button" className="popen__go" onClick={() => go(true)} disabled={!ready || going}>
        Entrer dans le musée
      </button>
      <nav className="popen__links" aria-label="Autres façons d’entrer">
        <a href="/" onClick={(e) => { e.preventDefault(); go(false) }}>Sans le son</a>
        <a href="/plan" onClick={(e) => { e.preventDefault(); navigate('/plan') }}>Le plan, en texte</a>
      </nav>
      <div className="popen__glow" aria-hidden="true" />
    </div>
  )
}

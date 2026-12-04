// Hall hotspots over the painted plate: five rooms, Galerie, Privé.
import { useEffect } from 'react'
import { OFFICE, type VisitRoom } from '../core/progress'
import { navigate } from '../core/router'
import { useProgress } from '../core/store'
import { useUi } from '../core/ui'
import { enterRoom } from '../museum/navigation'
import { goToRoom } from '../museum/Paperwork'
import { soundWanted, useSettings } from '../core/store'
import { allowSound } from '../museum/Intro'
import { footstep } from '../core/audio'
import { painted } from './mode'

/** push the hall toward the door, then go (skipped under reduced motion) */
function dive(left: string, top: string, go: () => void) {
  const root = document.querySelector<HTMLElement>('.painted-root')
  if (!root || useSettings.getState().reducedMotion) return go()
  root.style.setProperty('--dive-x', left)
  root.style.setProperty('--dive-y', top)
  root.classList.add('is-diving')
  document.body.classList.add('is-diving-ui')
  setTimeout(() => {
    go()
    root.classList.remove('is-diving')
    document.body.classList.remove('is-diving-ui')
  }, 900)
}

/** Percent positions along the painted hall arc (tune when the image lands). */
const DOORS: { id: VisitRoom | 'galerie' | 'prive'; label: string; left: string; top: string }[] = [
  // the five lit arches of hall.jpg, left to right; the gallery is the great alcove on the left,
  // « Privé » is the desk with the lamp (the office is behind it)
  { id: 'futur-1', label: '1. La Vie connectée', left: '21%', top: '65%' },
  { id: 'passe-2', label: '2. La Santé', left: '36.6%', top: '63%' },
  { id: 'futur-2', label: '3. L’IA générative', left: '50%', top: '54%' },
  { id: 'passe-3', label: '4. Le Climat', left: '65.6%', top: '63%' },
  { id: 'passe-1', label: '5. Les Hasards heureux', left: '80.5%', top: '65%' },
  { id: 'galerie', label: 'Galerie', left: '11%', top: '44%' },
  { id: 'prive', label: 'Privé', left: '59%', top: '76%' },
]

export function PaintedHallDoors() {
  const phases = useProgress((s) => s.p.phases)
  const ticketed = useProgress((s) => s.p.ticketed)
  if (!painted() || !ticketed) return null
  const allBack = Object.values(phases).every((x) => x === 'restored')

  const open = (id: (typeof DOORS)[number]['id']) => {
    if (id === 'galerie') {
      navigate('/galerie')
      return
    }
    if (id === 'prive') {
      enterRoom(OFFICE)
      return
    }
    if (painted()) enterRoom(id)
    else goToRoom(id)
  }

  return (
    <nav className="painted-doors" aria-label="Portes des salles">
      {DOORS.map((d) => {
        const restored = d.id !== 'galerie' && d.id !== 'prive' && phases[d.id as VisitRoom] === 'restored'
        return (
          <button
            key={d.id}
            type="button"
            className={`painted-door${restored ? ' is-lit' : ''}${d.id === 'prive' ? (allBack ? ' is-private-ready' : ' is-private-dark') : ''}`}
            style={{ left: d.left, top: d.top }}
            onClick={() => dive(d.left, d.top, () => open(d.id))}
          >
            <span className="painted-door__label">{d.label}</span>
            {restored && <span className="painted-door__punch" aria-hidden="true" />}
          </button>
        )
      })}
    </nav>
  )
}

/** Exterior: « Entrer » opens the hall (sets entered). */
export function PaintedEnter() {
  // the first image of the visit: close on the door light, the camera pulls back until we see the brain
  useEffect(() => {
    if (!painted() || sessionStorage.getItem('dc:arrived')) return
    sessionStorage.setItem('dc:arrived', '1')
    document.body.classList.add('is-arriving')
    const t = setTimeout(() => document.body.classList.remove('is-arriving'), 5200)
    return () => {
      clearTimeout(t)
      document.body.classList.remove('is-arriving')
    }
  }, [])
  if (!painted()) return null
  return (
    <div className="painted-enter">
      <button
        type="button"
        className="paper painted-enter__btn"
        onClick={() => {
          // a returning visitor skipped the opening screen: this click is where the sound comes back
          const st = useSettings.getState()
          // the first click of the visit is where the browser allows sound: first visit, or the last choice
          if (!st.sound && (!st.warned || soundWanted)) allowSound(true)
          // walk the path: three steps on stone, then the door light fills the screen
          ;[0, 420, 840].forEach((t) => setTimeout(() => footstep('stone', 0.8), t))
          dive('50%', '59%', () => useUi.getState().set({ entered: true }))
        }}
      >
        Entrer
      </button>
    </div>
  )
}

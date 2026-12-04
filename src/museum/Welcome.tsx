// The gallery sheet, the skip button, and the reactions to time and to the tab.
import { useEffect, useState } from 'react'
import { expo } from '../content/rooms'
import { UI } from '../content/texts'
import { speak } from '../core/speak'
import { useProgress } from '../core/store'
import { useUi } from '../core/ui'
import { HeldSheet, InkLink, PaperButton, Stamp } from '../kit/paper'
import { reaction } from './reactions'

export function SkipSequence() {
  const skip = useUi((s) => s.skip)
  if (!skip) return null
  return (
    <InkLink className="skip-seq no-glitch" onClick={skip}>
      {UI.skip}
    </InkLink>
  )
}

const GALLERY_QUIZ: { q: string; choices: [string, string, string]; answer: number }[] = [
  { q: 'En quelle année a eu lieu la première Nuit de l’Info ?', choices: ['2007', '2010', '2015'], answer: 0 },
  { q: 'Où a commencé la première nuit ?', choices: ['Mulhouse et Sophia Antipolis', 'Paris seulement', 'En ligne'], answer: 0 },
  { q: 'Que marque l’édition 2026 ?', choices: ['La vingtième', 'La dernière', 'La première'], answer: 0 },
  { q: 'En 2031, une équipe invente quoi à quatre heures ?', choices: ['Une traduction de la langue des signes', 'Un vaccin', 'Un téléphone'], answer: 0 },
]

/** « 20 ans de Nuit de l’Info »: paper sheet over the corridor (quiz optional). */
export function GallerySheet({ onClose }: { onClose: () => void }) {
  const [quiz, setQuiz] = useState(false)
  const [step, setStep] = useState(0)
  const [score, setScore] = useState(0)
  useEffect(() => {
    useProgress.getState().galleryVisited()
    void speak('galerie')
  }, [])
  const done = step >= GALLERY_QUIZ.length
  return (
    <HeldSheet title="20 ans de Nuit de l’Info" labelId="gallery-title" onClose={onClose}>
      <p><em>Ferme à l’aube.</em></p>
      <ol className="p-gallery">
        {expo.map((e) => (
          <li key={e.id} className="p-cartel p-cartel--paper">
            <Stamp tone={e.mark === 'Archives' ? 'red' : 'blue'}>{e.mark}</Stamp>
            <h3>{e.year} · {e.title}</h3>
            <p>{e.text}</p>
            {e.source ? (
              <p className="p-cartel__source"><a href={e.source.url} target="_blank" rel="noreferrer">{e.source.title}</a></p>
            ) : e.mark === 'Archives' ? (
              <p className="p-cartel__source">archives manquantes</p>
            ) : null}
          </li>
        ))}
      </ol>
      {!quiz ? (
        <p><InkLink onClick={() => setQuiz(true)}>Quatre questions, si vous voulez</InkLink></p>
      ) : done ? (
        <p>Vous avez reconnu {score} sur {GALLERY_QUIZ.length} nuits.</p>
      ) : (
        <fieldset className="p-gallery-quiz">
          <legend>{GALLERY_QUIZ[step].q}</legend>
          {GALLERY_QUIZ[step].choices.map((c, i) => (
            <PaperButton
              key={c}
              onClick={() => {
                if (i === GALLERY_QUIZ[step].answer) setScore((s) => s + 1)
                setStep((s) => s + 1)
              }}
            >
              {c}
            </PaperButton>
          ))}
        </fieldset>
      )}
    </HeldSheet>
  )
}

/** Reactions to time and to the tab: 20 s and 60 s still, back to the tab. */
export function useIdleReactions(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const id = setInterval(() => {
      const ui = useUi.getState()
      if (ui.subtitle || ui.panel) return
      const idle = Date.now() - ui.lastActivity
      if (idle > 60000) reaction('still60')
      else if (idle > 20000) reaction('still20')
    }, 2500)
    // a lot of looking around without touching anything
    let travelled = 0
    let since = 0
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (e.timeStamp - since > 4000) {
        since = e.timeStamp
        travelled = 0
      }
      travelled += Math.hypot(e.movementX, e.movementY)
      if (travelled > 9000) {
        travelled = 0
        reaction('look')
      }
    }
    addEventListener('pointermove', onMove, { passive: true })
    const onVis = () => !document.hidden && reaction('tab')
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(id)
      removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [enabled])
}

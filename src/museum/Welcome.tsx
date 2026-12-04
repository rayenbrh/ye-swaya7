// The way in: opening screen and prologue, then in the hall the narrator (word by word) and the guide stepping
// into the light. Also the gallery sheet, the skip button, and the reactions to time and to the tab.
import { useEffect, useState } from 'react'
import { expo } from '../content/rooms'
import { UI } from '../content/texts'
import { skipLine, speak, speakAll } from '../core/speak'
import { useProgress, useSettings } from '../core/store'
import { useUi } from '../core/ui'
import { HeldSheet, InkLink, PaperButton, Stamp } from '../kit/paper'
import { useCamera } from './camera/store'
import { useCurator } from './Curator'
import { Intro, OpeningScreen, allowSound } from './Intro'
import { reaction } from './reactions'
import { painted } from '../painted/mode'
import { PaintedOpening } from '../painted/PaintedOpening'

/** Opening screen and prologue (first visit). */
export function Onboarding() {
  const warned = useSettings((s) => s.warned)
  const introDone = useProgress((s) => s.p.heard.includes('intro:done'))
  const entered = useUi((s) => s.entered)
  const [film, setFilm] = useState(true)
  // painted version: its own black opening, no 3D prologue (?3d=1 keeps the old one)
  if (painted()) return warned ? null : <PaintedOpening onStart={(sound) => allowSound(sound)} />
  if (!warned) return <OpeningScreen onStart={(sound, f) => { setFilm(f); allowSound(sound) }} />
  if (!introDone && !entered) return <Intro film={film} onDone={() => undefined} />
  return null
}

/** In the hall, after the ticket: the reveal, the narrator, then the guide. Skippable. */
export function useWelcome(active: boolean) {
  const ticketed = useProgress((s) => s.p.ticketed)
  const done = useProgress((s) => s.p.heard.includes('welcome:done'))
  const station = useCamera((s) => s.station)
  const space = useCamera((s) => s.shotlist?.space)
  useEffect(() => {
    if (!active || !ticketed || space !== 'hall') return
    if (done) {
      useCurator.getState().set({ lit: true })
      return
    }
    if (station !== 'hall-1' && station !== 'hall-2') return
    let skipped = false
    useUi.getState().set({
      skip: () => {
        skipped = true
        skipLine()
      },
    })
    const run = async () => {
      if (station === 'hall-1') {
        await new Promise((r) => setTimeout(r, 900))
        if (!skipped) await new Promise<void>((r) => (useCamera.getState().goTo('hall-2', { onArrive: () => r() }) ? undefined : r()))
      }
      if (!skipped) await speakAll(['nar-1', 'nar-2', 'nar-3', 'nar-4'])
      // the guide steps into the light: a spotlight click, then he speaks
      useCurator.getState().set({ lit: true })
      if (!skipped) {
        await new Promise((r) => setTimeout(r, 900))
        await speakAll(['cur-1', 'cur-2'])
      }
      useUi.getState().set({ skip: null, welcomed: true })
      useProgress.getState().hear('welcome:done')
      useCamera.getState().goTo('centre')
    }
    void run()
    return () => {
      skipped = true
      useUi.getState().set({ skip: null })
    }
    // the sequence runs once from where it starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, ticketed, done, space])
}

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
    const onVis = () => !document.hidden && reaction('tab')
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [enabled])
}

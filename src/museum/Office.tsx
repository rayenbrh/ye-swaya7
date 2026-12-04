// The office (futur-3): the letter to 2046, the old letter handed back (the reveal), the office of the choices,
// then the end. Nobody ever says who the guide is.
import { useEffect, useState } from 'react'
import { LETTER_MAX, VISIT, memory, signature, ticketName } from '../core/progress'
import { navigate, searchParam } from '../core/router'
import { say, skipLine, speak, speakAll } from '../core/speak'
import { useProgress, useSettings } from '../core/store'
import { setAirLayers, sfx, theme } from '../core/audio'
import { actionCards } from '../content/rooms'
import { UI } from '../content/texts'
import { InkLink, PaperButton, Stamp } from '../kit/paper'
import { muteReactions } from './reactions'
import { cue } from '../painted/cineSound'

/** The office lights things up one by one: the 3D reads this. */
export const officeStage = { value: 'write' as 'write' | 'sealed' | 'years' | 'reveal' | 'office' | 'end' }
const listeners = new Set<() => void>()
const setStage = (s: typeof officeStage.value) => {
  officeStage.value = s
  listeners.forEach((f) => f())
}
export function useOfficeStage() {
  const [, force] = useState(0)
  useEffect(() => {
    const f = () => force((n) => n + 1)
    listeners.add(f)
    return () => void listeners.delete(f)
  }, [])
  return officeStage.value
}

const today = () => new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

/** The old letter: the same words, yellowed, coffee ring, faded stamp, today's date. */
function OldLetter() {
  const p = useProgress((s) => s.p)
  const card = actionCards().find((a) => a.id === p.letter?.card)
  return (
    <article className="p-oldletter" aria-label="Une vieille lettre">
      <i className="p-oldletter__ring" aria-hidden="true" />
      <p className="p-oldletter__date">{today()}</p>
      <p className="p-oldletter__text" dir="auto">{p.letter?.text || ' '}</p>
      {card && <p className="p-oldletter__card"><strong>{card.title}.</strong> {card.text}</p>}
      <p className="p-oldletter__sign" dir="auto">{signature(p)}</p>
      <Stamp tone="red">100 % humain</Stamp>
    </article>
  )
}

/** The ticket 2026 → 2046 as a picture to keep. */
function downloadTicket() {
  const p = useProgress.getState().p
  const c = document.createElement('canvas')
  c.width = 1200
  c.height = 560
  const g = c.getContext('2d')
  if (!g) return
  g.fillStyle = '#ece2cc'
  g.fillRect(0, 0, 1200, 560)
  g.strokeStyle = '#6b5a44'
  g.setLineDash([8, 8])
  g.beginPath()
  g.moveTo(960, 30)
  g.lineTo(960, 530)
  g.stroke()
  g.fillStyle = '#9a3a24'
  g.font = '600 22px Georgia, serif'
  g.fillText('MUSÉE DES RÉUSSITES · BILLET 2026 → 2046', 60, 80)
  g.fillStyle = '#2a1f14'
  g.font = '56px Georgia, serif'
  g.fillText(ticketName(p), 60, 160)
  g.font = '26px Georgia, serif'
  const words = (p.letter?.text || '…').split(/\s+/)
  let line = ''
  let y = 230
  for (const w of words) {
    if (g.measureText(`${line} ${w}`).width > 840) {
      g.fillText(line, 60, y)
      y += 36
      line = w
      if (y > 420) break
    } else line = line ? `${line} ${w}` : w
  }
  if (y <= 420) g.fillText(line, 60, y)
  const card = actionCards().find((a) => a.id === p.letter?.card)
  g.fillStyle = '#5a4a38'
  g.font = '22px Georgia, serif'
  if (card) g.fillText(`Promesse : ${card.title}`, 60, 480)
  g.fillText(`Mémoire ${memory(p)} %`, 990, 120)
  g.fillText(today(), 990, 160)
  g.fillText('N° 0801', 990, 480)
  const a = document.createElement('a')
  a.download = 'billet-2046.png'
  a.href = c.toDataURL('image/png')
  a.click()
}

/** Wait that a click or a key can cut short. */
function hold(ms: number, signal: { skip: boolean }) {
  return new Promise<void>((resolve) => {
    const t0 = performance.now()
    const step = () => (signal.skip || performance.now() - t0 >= ms ? resolve() : requestAnimationFrame(step))
    requestAnimationFrame(step)
  })
}

/** The clock of twenty years: ticks that run faster and faster, then slow down to one last tick. */
function clockOfYears(ms: number, signal: { skip: boolean }) {
  const ticks: number[] = []
  for (let i = 0, t = 0; t < ms - 400; i++) {
    const k = t / ms
    t += Math.max(38, 520 * Math.pow(Math.abs(k - 0.55) * 1.8, 1.6) + 38)
    ticks.push(t)
  }
  const ids = ticks.map((t) => window.setTimeout(() => !signal.skip && sfx('tick'), t))
  return () => ids.forEach(clearTimeout)
}

export function OfficeOverlay() {
  const stage = useOfficeStage()
  const calm = useSettings((s) => s.reducedMotion)
  const [text, setText] = useState('')
  const [card, setCard] = useState<string | null>(null)
  const [step, setStep] = useState(0)
  const [lookUp, setLookUp] = useState(false)
  const [lit, setLit] = useState(0)
  const [lampClose, setLampClose] = useState(false)

  // where to start: a reload keeps the place; ?scene=fin jumps to the end for the jury
  useEffect(() => {
    muteReactions(true)
    const st = useProgress.getState()
    if (searchParam('scene') === 'fin') {
      for (const v of VISIT) if (st.p.phases[v.room] !== 'restored') st.restore(v.room)
      if (!st.p.letter) st.writeLetter('Rester curieux. Écrire moi-même. Revenir.', actionCards()[0]?.id ?? null)
      st.reveal()
      setStage('end')
    } else setStage(st.p.revealed ? 'office' : st.p.letter ? 'reveal' : 'write')
    if (!useProgress.getState().p.letter) setTimeout(() => void speak('letter-ask'), 1200)
    return () => muteReactions(false)
  }, [])

  // a sequence can always be cut short with one click or one key
  const [signal] = useState(() => ({ skip: false }))
  useEffect(() => {
    if (stage !== 'sealed' && stage !== 'years') return
    signal.skip = false
    const cut = () => (signal.skip = true)
    addEventListener('pointerdown', cut)
    addEventListener('keydown', cut)
    return () => {
      removeEventListener('pointerdown', cut)
      removeEventListener('keydown', cut)
    }
  }, [stage, signal])

  // the letter asks for nothing for 40 s; then the lamp comes closer; at 75 s, one gentle line, once
  useEffect(() => {
    if (stage !== 'write') return
    let idle = 0
    let said = false
    const reset = () => {
      idle = 0
      setLampClose(false)
    }
    const iv = setInterval(() => {
      if (document.hidden) return
      idle++
      if (idle === 40) setLampClose(true)
      if (idle === 75 && !said) {
        said = true
        void say('Une phrase suffit. Même de travers.')
      }
    }, 1000)
    addEventListener('keydown', reset)
    return () => {
      clearInterval(iv)
      removeEventListener('keydown', reset)
    }
  }, [stage])

  // the pen follows the real typing rhythm and stops when the hand stops
  const [lastPen, setLastPen] = useState(0)
  const pen = () => {
    const now = performance.now()
    if (now - lastPen < 70) return
    setLastPen(now)
    sfx('pencil')
  }

  // the seal: fold, fold, fold, wax, stamp, drawer open, paper in, drawer closed. Each sound ends before the next.
  const seal = async () => {
    useProgress.getState().writeLetter(text, card)
    skipLine()
    setStage('sealed')
    const k = calm ? 0.4 : 1
    const beats: [number, () => void][] = [
      [0, () => (setStep(1), sfx('fold'))],
      [450, () => (setStep(2), sfx('fold'))],
      [450, () => (setStep(3), sfx('fold'))],
      [650, () => (setStep(4), sfx('grains'))],
      [600, () => (setStep(5), sfx('stamp'))],
      [1000, () => (setStep(6), cue('drawer'))],
      [800, () => (setStep(7), sfx('paper'))],
      [700, () => (setStep(8), sfx('door'))],
    ]
    for (const [wait, act] of beats) {
      await hold(wait * k, signal)
      act()
    }
    await hold(1600 * k, signal)
    await speak('letter-sealed')
    setStage('years')
  }

  // twenty years: the drawer does not move, the light of the window turns, the lamp goes out and someone
  // turns it on again, every year. No text. Then the second drawer.
  useEffect(() => {
    if (stage !== 'years') return
    const ms = calm ? 1500 : 7200
    const stop = clockOfYears(ms, signal)
    let alive = true
    void hold(ms, signal).then(() => {
      if (!alive) return
      cue('drawer', 0.7)
      setStage('reveal')
    })
    return () => {
      alive = false
      stop()
    }
  }, [stage, calm, signal])

  // the old letter: total silence, long enough to read all of it; « Lever les yeux » comes late and small
  useEffect(() => {
    if (stage !== 'reveal') return
    skipLine()
    setAirLayers(0)
    setLookUp(false)
    const len = useProgress.getState().p.letter?.text.length ?? 0
    const t = setTimeout(() => setLookUp(true), calm ? 1500 : Math.min(15000, 6000 + len * 45))
    return () => clearTimeout(t)
  }, [stage, calm])

  // looking up: the lamps come on one by one, each shows one thing the visitor chose; skipped rooms stay
  // under a cloth. The theme resolves here for the first time. Then the only line, in a gap of the melody.
  useEffect(() => {
    if (stage !== 'office') return
    setAirLayers(1)
    setLit(0)
    const gap = calm ? 200 : 1100
    const ts: number[] = []
    ts.push(window.setTimeout(() => theme(true), 600))
    VISIT.forEach((_, i) => ts.push(window.setTimeout(() => (setLit(i + 1), sfx('filament')), 900 + i * gap)))
    ts.push(
      window.setTimeout(
        () => {
          const { p } = useProgress.getState()
          const isMissing = VISIT.some((v) => !p.choices[v.choice])
          void speakAll([p.letter?.text.trim() ? 'office-read' : 'letter-empty', ...(isMissing ? ['office-skipped'] : [])])
        },
        900 + VISIT.length * gap + 1400,
      ),
    )
    return () => ts.forEach(clearTimeout)
  }, [stage, calm])

  const shown = stage === 'write' || stage === 'end'
  return (
    <div className={`room-overlay p-office is-${stage}`}>
      {shown && <InkLink className="p-back no-glitch" onClick={() => navigate('/')}>{UI.backToHall}</InkLink>}
      {stage === 'write' && (
        <form className={`p-letter paper${lampClose ? ' is-lamp-close' : ''}`} onSubmit={(e) => { e.preventDefault(); void seal() }} aria-labelledby="letter-title">
          <h2 id="letter-title">À 2046</h2>
          <label htmlFor="letter" className="sr-only">Votre lettre</label>
          <textarea id="letter" dir="auto" maxLength={LETTER_MAX} rows={7} value={text} onChange={(e) => { setText(e.target.value); pen() }} />
          <p className="p-letter__count" aria-live="polite">{text.length} / {LETTER_MAX}</p>
          <fieldset>
            <legend>Une promesse, si vous voulez</legend>
            {actionCards().map((a) => (
              <label key={a.id} className="p-letter__card">
                <input type="radio" name="card" checked={card === a.id} onChange={() => setCard(card === a.id ? null : a.id)} />
                <span><strong>{a.title}.</strong> {a.text}</span>
              </label>
            ))}
          </fieldset>
          <PaperButton type="submit">{UI.seal}</PaperButton>
        </form>
      )}
      {stage === 'sealed' && (
        <div className="p-seal" data-step={step} aria-live="polite">
          <div className="p-seal__drawer" aria-hidden="true" />
          <div className="p-seal__paper" aria-hidden="true">
            <i className="p-seal__wax" />
          </div>
          <p className="sr-only">La lettre est scellée et rangée dans le tiroir.</p>
        </div>
      )}
      {stage === 'years' && (
        <div className="p-years" aria-hidden="true">
          <div className="p-years__window" />
          <div className="p-years__lamp" />
          <div className="p-years__drawer" />
        </div>
      )}
      {stage === 'reveal' && (
        <div className="p-reveal">
          <OldLetter />
          {lookUp && (
            <p className="p-lookup">
              <InkLink onClick={() => setStage('office')}>Lever les yeux</InkLink>
            </p>
          )}
        </div>
      )}
      {stage === 'office' && <Lamps lit={lit} onNext={() => setStage('end')} />}
      {stage === 'end' && <TheEnd />}
    </div>
  )
}

/** The office wall: one lamp per room, each lighting what the visitor chose there. */
function Lamps({ lit, onNext }: { lit: number; onNext: () => void }) {
  const p = useProgress((s) => s.p)
  return (
    <section className="p-lamps" aria-label="Le bureau">
      <ol>
        {VISIT.map((v, i) => {
          const choice = p.choices[v.choice]
          const hasFragment = p.fragments.includes(v.fragment)
          return (
            <li key={v.room} className={`p-lamp${i < lit ? ' is-on' : ''}${choice ? '' : ' is-cloth'}`}>
              <span className="p-lamp__title">{CHOICE_LABEL[v.choice]}</span>
              <em>{choice ? showChoice(v.choice, choice) : 'Sous un drap'}</em>
              {choice && <span className="p-lamp__date">2026</span>}
              {hasFragment && <span className="p-lamp__found">{FRAGMENT_NAME[v.fragment]}</span>}
            </li>
          )
        })}
      </ol>
      {lit >= VISIT.length && (
        <p className="p-lamps__next">
          <PaperButton onClick={onNext}>La suite</PaperButton>
        </p>
      )}
    </section>
  )
}

function TheEnd() {
  const p = useProgress((s) => s.p)
  const found = VISIT.filter((v) => p.phases[v.room] === 'restored')
  return (
    <section className="p-end paper" aria-labelledby="end-title">
      <h2 id="end-title">À dans vingt ans.</h2>
      <ol className="p-end__montage">
        {found.map((v) => (
          <li key={v.room}>
            {v.title}
            {p.choices[v.choice] && <> · <em>{showChoice(v.choice, p.choices[v.choice])}</em></>}
          </li>
        ))}
        {p.fragments.map((f) => <li key={f}>Trouvé : <em>{FRAGMENT_NAME[f] ?? f}</em></li>)}
      </ol>
      <p>Mémoire {memory(p)} %.</p>
      <p className="p-end__voices">Voix générées par une machine. Mots écrits par des humains.</p>
      <p className="p-guide__actions">
        <PaperButton onClick={downloadTicket}>{UI.download}</PaperButton>
        <PaperButton onClick={() => navigate('/credits')}>Générique</PaperButton>
        <PaperButton onClick={() => navigate('/')}>{UI.walkAgain}</PaperButton>
      </p>
    </section>
  )
}

const CHOICE_LABEL: Record<string, string> = {
  app: 'Votre premier objet',
  year: 'L’année où vous vous êtes arrêté',
  word: 'Votre mot',
  votes: 'Vos trois votes',
  drawer: 'Votre premier tiroir',
}
const FRAGMENT_NAME: Record<string, string> = {
  miroir: 'le vieux miroir',
  'carnet-vaccin': 'le carnet de vaccination',
  tasse: 'la tasse du guide',
  chaussures: 'les chaussures mouillées',
  'badge-2031': 'le badge de 2031',
}
const VOTE_WORDS: Record<string, string> = { pour: 'pour', contre: 'contre', pourquoi: 'je demande pourquoi' }
/** a recorded choice, as a visitor reads it (votes are stored as "pour,contre,pourquoi") */
function showChoice(key: string, value: string) {
  if (key === 'votes') return value.split(',').map((w) => VOTE_WORDS[w] ?? w).join(', ')
  return value
}

// The office (futur-3): the letter to 2046, the old letter handed back (the reveal), the office of the choices,
// then the end. Nobody ever says who the guide is.
import { useEffect, useState } from 'react'
import { LETTER_MAX, VISIT, memory, signature, ticketName } from '../core/progress'
import { navigate, searchParam } from '../core/router'
import { skipLine, speak } from '../core/speak'
import { useProgress } from '../core/store'
import { setAirLayers, sfx, theme } from '../core/audio'
import { actionCards } from '../content/rooms'
import { UI } from '../content/texts'
import { InkLink, PaperButton, Stamp } from '../kit/paper'
import { muteReactions } from './reactions'

/** The office lights things up one by one: the 3D reads this. */
export const officeStage = { value: 'write' as 'write' | 'sealed' | 'reveal' | 'office' | 'end' }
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

export function OfficeOverlay() {
  const stage = useOfficeStage()
  const [text, setText] = useState('')
  const [card, setCard] = useState<string | null>(null)

  // where to start: a reload keeps the place; ?scene=fin jumps to the end for the jury
  useEffect(() => {
    muteReactions(true)
    const st = useProgress.getState()
    if (searchParam('scene') === 'fin') {
      // the jury sees a complete visit: every memory restored
      for (const v of VISIT) if (st.p.phases[v.room] !== 'restored') st.restore(v.room)
      if (!st.p.letter) st.writeLetter('Rester curieux. Écrire moi-même. Revenir.', actionCards()[0]?.id ?? null)
      st.reveal()
      setStage('end')
    } else setStage(st.p.revealed ? 'office' : st.p.letter ? 'reveal' : 'write')
    if (!st.p.letter) setTimeout(() => void speak('letter-ask'), 1200)
    return () => muteReactions(false)
  }, [])

  // the reveal: no word, no music, 6 s, all ambience out; then free to read
  useEffect(() => {
    if (stage !== 'reveal') return
    skipLine()
    setAirLayers(0)
    const t = setTimeout(() => {
      useProgress.getState().reveal()
      setStage('office')
    }, 6000)
    return () => clearTimeout(t)
  }, [stage])

  useEffect(() => {
    if (stage !== 'office') return
    setAirLayers(1)
    const t = setTimeout(() => void speak(useProgress.getState().p.letter?.text.trim() ? 'office-read' : 'letter-empty'), 900)
    return () => clearTimeout(t)
  }, [stage])

  const seal = async () => {
    sfx('stamp')
    useProgress.getState().writeLetter(text, card)
    setStage('sealed')
    await speak('letter-sealed')
    setTimeout(() => setStage('reveal'), 1200)
  }

  return (
    <div className="room-overlay p-office">
      {stage !== 'reveal' && <InkLink className="p-back no-glitch" onClick={() => navigate('/')}>{UI.backToHall}</InkLink>}
      {stage === 'write' && (
        <form className="p-letter paper" onSubmit={(e) => { e.preventDefault(); void seal() }} aria-labelledby="letter-title">
          <h2 id="letter-title">À 2046</h2>
          <label htmlFor="letter" className="sr-only">Votre lettre</label>
          <textarea id="letter" dir="auto" maxLength={LETTER_MAX} rows={7} value={text} onChange={(e) => setText(e.target.value)} />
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
      {stage === 'sealed' && <p className="p-wax" aria-live="polite">La lettre est scellée.</p>}
      {(stage === 'reveal' || stage === 'office') && (
        <div className={`p-reveal${stage === 'office' ? ' is-free' : ''}`}>
          <OldLetter />
          {stage === 'office' && (
            <p className="p-memory__actions">
              <PaperButton onClick={() => { theme(true); setStage('end') }}>La suite</PaperButton>
            </p>
          )}
        </div>
      )}
      {stage === 'end' && <TheEnd />}
    </div>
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
        {p.fragments.length > 0 && <li>{p.fragments.length} {p.fragments.length > 1 ? 'objets trouvés' : 'objet trouvé'}</li>}
      </ol>
      <p>Mémoire {memory(p)} %.</p>
      <p className="p-guide__actions">
        <PaperButton onClick={downloadTicket}>{UI.download}</PaperButton>
        <PaperButton onClick={() => navigate('/credits')}>Générique</PaperButton>
        <PaperButton onClick={() => navigate('/')}>{UI.walkAgain}</PaperButton>
      </p>
    </section>
  )
}

const VOTE_WORDS: Record<string, string> = { pour: 'pour', contre: 'contre', pourquoi: 'je demande pourquoi' }
/** a recorded choice, as a visitor reads it (votes are stored as "pour,contre,pourquoi") */
function showChoice(key: string, value: string) {
  if (key === 'votes') return value.split(',').map((w) => VOTE_WORDS[w] ?? w).join(', ')
  return value
}

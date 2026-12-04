// /plan: the museum without 3D, as the printed catalogue of the exhibition. Same rooms, same data, same ending.
import { useState } from 'react'
import { LETTER_MAX, VISIT, entryOf, memory, signature, type TrialId, type VisitRoom } from '../core/progress'
import { useRoomContext } from '../core/roomContext'
import { navigate } from '../core/router'
import { speakAll } from '../core/speak'
import { useProgress } from '../core/store'
import { useUi } from '../core/ui'
import { actionCards, expo, rooms, type MemoryRoom } from '../content/rooms'
import { OPENING, UI } from '../content/texts'
import { Dialogue } from '../kit/Dialogue'
import { InkLink, PaperButton, Stamp } from '../kit/paper'
import { RoomBoundary, useTrialModule } from '../museum/RoomScene'
import { MemoryText, restoreRoom } from '../museum/RoomOverlay'
import { AudioGuide, Notebook, Transcript } from '../museum/Paperwork'

function ChallengePlain({ room }: { room: VisitRoom }) {
  const entry = VISIT.find((v) => v.room === room)!
  const team = entry.challenge.startsWith('salle') ? (entry.challenge as TrialId) : null
  const ctx = useRoomContext((team ?? 'salle-1') as TrialId, { onComplete: () => restoreRoom(room, 'completed'), onExit: () => restoreRoom(room, 'left') })
  const { mod, error } = useTrialModule(team)
  const Project = mod?.Project
  const fallback = <PaperButton onClick={() => restoreRoom(room, 'stand-in')}>{UI.restore}</PaperButton>
  return (
    <div className="plan__inside">
      {team && !error && Project ? <RoomBoundary resetKey={team} fallback={fallback}><Project ctx={ctx} /></RoomBoundary> : fallback}
      <p><InkLink onClick={() => restoreRoom(room, 'left')}>{UI.leave}</InkLink></p>
    </div>
  )
}

/** Exported for the painted year rail (PAINTED.md P1). */
export function YearSlider({ room }: { room: VisitRoom }) {
  const choice = entryOf(room)!.choice
  const saved = useProgress((s) => s.p.choices[choice])
  const [year, setYear] = useState(saved && choice === 'year' ? Number(saved) || 2016 : 2016)
  return (
    <label className="plan__slider">
      Ligne du temps
      <input
        type="range"
        min={2006}
        max={2026}
        value={year}
        onChange={(e) => {
          const y = Number(e.target.value)
          setYear(y)
          if (choice === 'year') useProgress.getState().choose('year', String(y))
        }}
      />
      <span>{year}</span>
    </label>
  )
}

function ObjectsList({ room }: { room: VisitRoom }) {
  const r = rooms[room] as MemoryRoom
  return (
    <ul className="plan__objects">
      {r.archives.map((c) => (
        <li key={c.id}>
          <Stamp tone="red">Archives</Stamp> <strong>{c.title}</strong> — {c.who}, {c.year}. {c.text}
        </li>
      ))}
      {r.futur.map((c) => (
        <li key={c.id}>
          <Stamp tone="blue">Souvenir de 2046</Stamp> <strong>{c.title}</strong> — {c.text}
        </li>
      ))}
    </ul>
  )
}

function LetterPlain() {
  const p = useProgress((s) => s.p)
  const [text, setText] = useState('')
  const [card, setCard] = useState<string | null>(null)
  if (p.letter)
    return (
      <article className="p-oldletter p-oldletter--plain">
        <p dir="auto">{p.letter.text || ' '}</p>
        <p dir="auto">{signature(p)}</p>
        <Stamp tone="red">100 % humain</Stamp>
        {!p.revealed && (
          <p>
            <PaperButton
              onClick={() => {
                useProgress.getState().reveal()
                void speakAll(['office-read'])
              }}
            >
              Lire la lettre jaunie
            </PaperButton>
          </p>
        )}
      </article>
    )
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        useProgress.getState().writeLetter(text, card)
        void speakAll(['letter-sealed', 'office-read'])
      }}
    >
      <label htmlFor="plan-letter">Écrivez à 2046. Et s’il vous plaît, écrivez-le vous-même.</label>
      <textarea id="plan-letter" dir="auto" maxLength={LETTER_MAX} rows={5} value={text} onChange={(e) => setText(e.target.value)} />
      <p>{text.length} / {LETTER_MAX}</p>
      <fieldset>
        <legend>Une promesse, si vous voulez</legend>
        {actionCards().map((a) => (
          <label key={a.id} className="p-letter__card">
            <input type="radio" name="plan-card" checked={card === a.id} onChange={() => setCard(a.id)} /> <strong>{a.title}.</strong> {a.text}
          </label>
        ))}
      </fieldset>
      <PaperButton type="submit">{UI.seal}</PaperButton>
    </form>
  )
}

export function PlanPage() {
  const p = useProgress((s) => s.p)
  const [open, setOpen] = useState<VisitRoom | null>(null)
  return (
    <main className="plan">
      <p className="plan__tools">
        <InkLink onClick={() => useUi.getState().set({ panel: 'carnet' })}>Carnet</InkLink>
        {' · '}
        <InkLink onClick={() => useUi.getState().set({ panel: 'settings' })}>Audioguide</InkLink>
      </p>
      <header>
        <h1>Dernier Croissant</h1>
        <p className="plan__lead">Le musée des réussites de l’Humanité, de 2006 à 2046.</p>
        <p>{OPENING}</p>
        <p>
          Vous êtes tombé à travers le temps, dans un musée de 2046. Un guide humain vous fait visiter cinq salles. Le passé
          est vrai, daté et sourcé : « Archives ». Ce qui vient après 2026 s’efface ; un défi le restaure : « Souvenir de
          2046 ».
        </p>
        <p>
          Mémoire : {memory(p)} %.{' '}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault()
              navigate('/')
            }}
          >
            Aller au musée en 3D
          </a>
        </p>
      </header>
      <ol className="plan__rooms">
        {VISIT.map((v, i) => {
          const r = rooms[v.room] as MemoryRoom
          const phase = p.phases[v.room]
          return (
            <li key={v.room} className={`plan__room is-${phase}`}>
              <h2>
                {i + 1}. {v.title}
              </h2>
              <p className="plan__meta">Défi : {v.challenge} · fragment : {v.fragment}</p>
              <YearSlider room={v.room} />
              <MemoryText room={r} future={phase === 'restored' ? 'clear' : phase === 'past' ? 'hidden' : 'scrambled'} />
              <ObjectsList room={v.room} />
              {phase !== 'restored' &&
                (open === v.room ? (
                  <ChallengePlain room={v.room} />
                ) : (
                  <p>
                    <PaperButton
                      onClick={() => {
                        useProgress.getState().setPhase(v.room, 'challenge')
                        setOpen(v.room)
                      }}
                    >
                      {UI.challenge}
                    </PaperButton>
                    {' '}
                    <a href={`/salle/${v.challenge.startsWith('salle') ? v.challenge.slice(-1) : ''}`} onClick={(e) => {
                      if (!v.challenge.startsWith('salle')) e.preventDefault()
                    }}>
                      {v.challenge.startsWith('salle') ? `Ouvrir /salle/${v.challenge.slice(-1)}` : 'Défi maison (bientôt)'}
                    </a>
                  </p>
                ))}
            </li>
          )
        })}
      </ol>
      <section aria-labelledby="expo-h">
        <h2 id="expo-h">20 ans de Nuit de l’Info</h2>
        <p><em>Ferme à l’aube.</em> <a href="/galerie" onClick={(e) => { e.preventDefault(); navigate('/galerie') }}>Voir le corridor</a></p>
        <ul>
          {expo.map((c) => (
            <li key={c.id}>
              <strong>{c.title}</strong> ({c.year}, {c.mark}). {c.text}
              {!c.source && c.mark === 'Archives' ? ' — archives manquantes' : ''}
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="bureau-h">
        <h2 id="bureau-h">Privé</h2>
        <LetterPlain />
      </section>
      <footer>
        <a
          href="/credits"
          onClick={(e) => {
            e.preventDefault()
            navigate('/credits')
          }}
        >
          Crédits et sources
        </a>
      </footer>
      <Dialogue />
      <Notebook />
      <AudioGuide />
      <Transcript />
    </main>
  )
}

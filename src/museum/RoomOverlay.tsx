// The HTML layer of a room (V3): the past, the 2046 door that glitches, the challenge, the restored future.
// No timer, no game over: leave, fail, win or crash, the memory comes back.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { entryOf, isVisitRoom, type ChallengeId, type TrialId, type VisitRoom } from '../core/progress'
import { useRoomContext, type TrialResult } from '../core/roomContext'
import { navigate } from '../core/router'
import { speak, speakAll } from '../core/speak'
import { useProgress } from '../core/store'
import { announce } from '../core/ui'
import { sfx, theme } from '../core/audio'
import { UI } from '../content/texts'
import { rooms, type Cartel, type MemoryRoom as MemoryRoomContent } from '../content/rooms'
import { MemoryText as MemoryTextFx } from '../kit'
import { forgetText, playGlitch } from '../kit/glitch'
import { InkLink, Notice, PaperButton, Stamp } from '../kit/paper'
import { RoomBoundary, useTrialModule } from './trials'
import type { TrialRoomModule } from '../kit'
import { muteReactions, reaction } from './reactions'

/** the word box answers from this small list, never from an AI */
const IA_REPLIES: Record<string, string> = {
  demain: 'Demain est déjà écrit quelque part.',
  oui: 'Oui. Ensuite vient la question.',
  non: 'Non. Et pourtant ça continue.',
  humain: 'Vingt watts. C’est tout.',
}

/** paper word box for room 3 */
function WordPaper() {
  const chosen = useProgress((s) => s.p.choices.word)
  const [out, setOut] = useState(chosen ? IA_REPLIES[chosen] ?? `« ${chosen} » : une phrase locale, rien de plus.` : '')
  if (chosen && !out) return null
  return (
    <form
      className="p-memory__word paper"
      onSubmit={(e) => {
        e.preventDefault()
        if (useProgress.getState().p.choices.word) return
        const fd = new FormData(e.currentTarget)
        const w = String(fd.get('w') || '').trim().toLowerCase().slice(0, 24)
        if (!w) return
        useProgress.getState().choose('word', w)
        setOut(IA_REPLIES[w] ?? `« ${w} » : une phrase locale, rien de plus.`)
      }}
    >
      <label htmlFor="ia-word">Un mot</label>
      <input id="ia-word" name="w" maxLength={24} disabled={!!chosen} defaultValue={chosen ?? ''} />
      {out && <p>{out}</p>}
    </form>
  )
}

export function BackToMap() {
  return (
    <InkLink className="p-back no-glitch" onClick={() => navigate('/')}>
      {UI.backToHall}
    </InkLink>
  )
}

function CartelBlock({ c, scrambled = false }: { c: Cartel; scrambled?: boolean }) {
  const future = /2046/.test(c.mark)
  const text = typeof location !== 'undefined' && location.pathname.startsWith('/plan') && c.more ? c.more : c.text
  return (
    <article className="cartel p-cartel" aria-labelledby={`cartel-${c.id}`}>
      <Stamp tone={future ? 'blue' : 'red'}>{future ? 'Souvenir de 2046' : 'Archives'}</Stamp>
      <h3 id={`cartel-${c.id}`} aria-label={c.title}>{scrambled ? <span aria-hidden="true">{forgetText(c.title, 0.7, c.title.length)}</span> : c.title}</h3>
      <p className="p-cartel__who">{c.who}, {c.year}</p>
      {/* screen readers always get the whole text; only the eyes see 2046 come apart */}
      <p className="p-cartel__text" aria-label={scrambled ? text : undefined}>{scrambled ? <span aria-hidden="true">{forgetText(text, 0.75, text.length + 3)}</span> : text}</p>
      {c.source && !scrambled && <p className="p-cartel__source"><a href={c.source.url} target="_blank" rel="noreferrer">{c.source.title}</a></p>}
    </article>
  )
}

/** Content of a memory room as text: the past, the brass line « 2026 », then 2046. Also used by /plan. */
export function MemoryText({ room, future = 'clear' }: { room: MemoryRoomContent; future?: 'clear' | 'scrambled' | 'hidden' }) {
  return (
    <>
      <p className="memory-panel__line">{room.subtitle}</p>
      <section aria-label="Archives, 2006 à 2026">{room.archives.map((c) => <CartelBlock key={c.id} c={c} />)}</section>
      {future !== 'hidden' && (
        <>
          <p className="threshold p-memory__threshold" role="separator" aria-label="Seuil de 2026">2026</p>
          <section aria-label="Souvenirs de 2046">{room.futur.map((c) => <CartelBlock key={c.id} c={c} scrambled={future === 'scrambled'} />)}</section>
        </>
      )}
      {room.sources.length > 0 && (
        <p className="memory-panel__sources">
          Sources :{' '}
          {room.sources.map((s, i) => (
            <span key={s.url}>{i > 0 && ' · '}<a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></span>
          ))}
        </p>
      )}
    </>
  )
}

// ---------------------------------------------------------------- the lines of each room (prompts-v3/V3.md)

const PAST: Record<VisitRoom, string[]> = {
  'futur-1': ['r1-past'],
  'passe-2': ['r2-past-1', 'r2-past-2'],
  'futur-2': ['r3-past'],
  'passe-3': ['r4-past'],
  'passe-1': ['r5-past'],
}
const n = (r: VisitRoom) => ({ 'futur-1': 1, 'passe-2': 2, 'futur-2': 3, 'passe-3': 4, 'passe-1': 5 })[r]
const DONE = (r: VisitRoom) => (r === 'futur-2' ? ['r3-done', 'r3-done-2'] : [`r${n(r)}-done`])

/** A restored room: impulse across the gap, things back in place, warm light, chime, ticket punched. */
export function restoreRoom(room: VisitRoom, why: 'completed' | 'left' | 'failed' | 'stand-in') {
  const st = useProgress.getState()
  if (st.p.phases[room] === 'restored') return
  st.restore(room)
  muteReactions(false)
  // the restore is a 4 s shot (Cinema.tsx): nerve note, light from the centre, the earned notes at 3 s,
  // the ticket punched at 4.2 s, then 2 s to look before anyone speaks
  sfx('chime')
  const earned = Object.values(useProgress.getState().p.phases).filter((x) => x === 'restored').length
  setTimeout(() => theme(false, earned), 3000)
  setTimeout(() => sfx('chip'), 4200)
  announce(`${entryOf(room)!.title} : souvenir restauré. Mémoire plus 20 %.`)
  if (why === 'completed' || why === 'left' || why === 'failed') reaction(why)
  setTimeout(() => void speakAll(DONE(room)), why === 'stand-in' ? 300 : 6200)
}

// ---------------------------------------------------------------- the challenge slot

/** Loads the challenge (a team trial, or ours). « Quitter » is always there. Missing or broken: one paper button. */
// our own challenges (rooms 2 and 4), same module contract as the team trials
const OWN: Partial<Record<ChallengeId, () => Promise<{ default: TrialRoomModule }>>> = {
  confinement: () => import('../rooms/confinement'),
  chaise: () => import('../rooms/chaise'),
}
function useOwnModule(id: ChallengeId) {
  const [s, set] = useState<{ mod: TrialRoomModule | null; error: boolean }>({ mod: null, error: false })
  useEffect(() => {
    const load = OWN[id]
    if (!load) return
    let alive = true
    load()
      .then((m) => alive && set({ mod: m.default, error: false }))
      .catch(() => alive && set({ mod: null, error: true }))
    return () => {
      alive = false
    }
  }, [id])
  return s
}

function ChallengeSlot({ room, challenge }: { room: VisitRoom; challenge: ChallengeId }) {
  const team = challenge.startsWith('salle') ? (challenge as TrialId) : null
  const teamMod = useTrialModule(team)
  const ownMod = useOwnModule(challenge)
  const { mod, error } = team ? teamMod : ownMod
  const teamCtx = useRoomContext((team ?? 'salle-1') as TrialId, {
    onComplete: (_id, result?: TrialResult) => {
      if (result?.note) announce(result.note)
      restoreRoom(room, 'completed')
    },
    onExit: () => restoreRoom(room, 'left'),
  })
  useEffect(() => {
    muteReactions(true)
    // a team room opens with its host's line (croupière, inspector, workshop) before the challenge speaks
    const intro = team ? ((rooms[team] as { lines?: string[] }).lines ?? []) : []
    const t = intro.length ? window.setTimeout(() => void speakAll(intro), 700) : 0
    return () => {
      clearTimeout(t)
      muteReactions(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const standIn = (
    <Notice center>
      <p>{UI.restoration}</p>
      <PaperButton onClick={() => restoreRoom(room, 'stand-in')}>{UI.restore}</PaperButton>
    </Notice>
  )
  // our challenges must not borrow a team's unlock rule: complete always restores this room
  const ctx = team
    ? teamCtx
    : {
        ...teamCtx,
        complete: (result?: TrialResult) => {
          if (typeof result?.note === 'string') announce(result.note.slice(0, 140))
          restoreRoom(room, 'completed')
        },
      }
  const Project = mod?.Project
  const known = !!team || !!OWN[challenge]
  let body: ReactNode = standIn
  if (known && !error) body = Project ? <RoomBoundary resetKey={challenge} fallback={standIn}><Project ctx={ctx} /></RoomBoundary> : <Notice>{UI.roomLoading}</Notice>
  return (
    <div className="p-challenge">
      <InkLink className="p-challenge__leave no-glitch" onClick={() => restoreRoom(room, 'left')}>{UI.leave}</InkLink>
      <div className="room-stage">{body}</div>
    </div>
  )
}

// ---------------------------------------------------------------- a room of the visit

export function VisitRoomOverlay({ id }: { id: VisitRoom }) {
  const room = rooms[id] as MemoryRoomContent
  const entry = entryOf(id)!
  const phase = useProgress((s) => s.p.phases[id])
  const started = useRef(false)

  useEffect(() => {
    announce(`Vous entrez dans ${entry.title}.`)
    const st = useProgress.getState()
    if (st.p.seen.includes(id)) reaction('again')
    st.see(id)
    if (started.current) return
    started.current = true
    if (st.p.phases[id] === 'past') void speakAll(PAST[id])
    return () => muteReactions(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const openDoor = async () => {
    useProgress.getState().setPhase(id, 'glitch')
    const glitch = useProgress.getState().p.glitch
    if (glitch !== 'arrete') void playGlitch('door', 2400, glitch === 'doux' ? 0.35 : 0.8)
    sfx('fail')
    await speak(`r${n(id)}-door`)
  }

  return (
    <div className="room-overlay">
      <BackToMap />
      <section className="p-memory" aria-labelledby="memory-title">
        <p className="p-memory__meta">Salle {n(id)} sur 5</p>
        <h1 id="memory-title"><MemoryTextFx text={entry.title} /></h1>
        <p className="p-memory__line">{room.subtitle}</p>
        {id === 'futur-2' && phase === 'past' && <WordPaper />}
        <div className="p-memory__actions">
          {phase === 'past' && <PaperButton onClick={() => void openDoor()}>{UI.openDoor}</PaperButton>}
          {phase === 'glitch' && <PaperButton onClick={() => useProgress.getState().setPhase(id, 'challenge')}>{UI.challenge}</PaperButton>}
          {phase === 'restored' && <InkLink onClick={() => navigate('/')}>{UI.backToHall}</InkLink>}
        </div>
        {/* cartels stay for screen readers; PaintedHotspots opens them when clicked */}
        <div className="sr-only">
          <MemoryText room={room} future={phase === 'restored' ? 'clear' : phase === 'past' ? 'hidden' : 'scrambled'} />
        </div>
      </section>
      {phase === 'challenge' && <ChallengeSlot room={id} challenge={entry.challenge} />}
    </div>
  )
}

export const isVisit = (id: string): id is VisitRoom => isVisitRoom(id)


// Everything the visitor holds (paper only): the ticket desk, the punched ticket (memory), the audio guide
// (settings), the folded plan (navigation, also the accessible list), the notebook, the door plaques, the jury menu.
import { useEffect, useRef, useState } from 'react'
import { OFFICE, VISIT, memory, ticketName, type RoomId, type VisitRoom } from '../core/progress'
import { navigate, roomPath, useRoute } from '../core/router'
import { speak } from '../core/speak'
import { rememberedAt, storageWorks, useProgress, useSettings } from '../core/store'
import { useUi } from '../core/ui'
import { sfx, startHeartbeat, stopAll } from '../core/audio'
import { lines } from '../core/voices'
import { rooms } from '../content/rooms'
import { UI } from '../content/texts'
import { MoonIcon } from '../kit'
import { HeldSheet, InkLink, Notice, PaperButton, Ticket } from '../kit/paper'
import { useCamera } from './camera/store'
import { enterRoom, phaseLabel } from './navigation'
import { reaction } from './reactions'
import { painted } from '../painted/mode'

const inHall = () => useCamera.getState().shotlist?.space === 'hall'
/** the room the guide suggests next: the first not restored, in order */
export const suggested = (p = useProgress.getState().p): VisitRoom | null => VISIT.find((v) => p.phases[v.room] !== 'restored')?.room ?? null

/** Walk to a room: in the hall, to its door first; elsewhere, straight there. */
export function goToRoom(id: RoomId) {
  const reduced = useSettings.getState().reducedMotion
  useUi.getState().set({ panel: null })
  const i = VISIT.findIndex((v) => v.room === id)
  if (inHall() && !reduced && i >= 0) {
    if (useCamera.getState().goTo(`d${i + 1}`, { onArrive: () => setTimeout(() => enterRoom(id), 400) })) return
  }
  if (inHall() && !reduced && id === OFFICE && useCamera.getState().goTo('prive', { onArrive: () => setTimeout(() => enterRoom(id), 400) })) return
  enterRoom(id)
}

// ---------------------------------------------------------------- keys: P the plan, N the notebook

export function usePaperKeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (!useProgress.getState().p.ticketed) return
      const ui = useUi.getState()
      if (e.key === 'p' || e.key === 'P') ui.set({ panel: ui.panel === 'plan' ? null : 'plan' })
      if (e.key === 'n' || e.key === 'N') ui.set({ panel: ui.panel === 'carnet' ? null : 'carnet' })
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
}

// ---------------------------------------------------------------- the ticket desk (vestibule)

export function TicketDesk() {
  const ticketed = useProgress((s) => s.p.ticketed)
  const station = useCamera((s) => s.station)
  const space = useCamera((s) => s.shotlist?.space)
  const [name, setName] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const entered = useUi((s) => s.entered)
  // painted mode has no camera: the desk is simply the first thing in the hall
  const show = !ticketed && (painted() ? entered : space === 'hall' && station === 'hall-1')
  useEffect(() => {
    if (!show) return
    sfx('paper')
    const t = setTimeout(() => {
      input.current?.focus()
      void speak('ticket')
    }, 700)
    return () => clearTimeout(t)
  }, [show])
  if (!show) return null
  const done = (n: string) => {
    sfx('tear')
    useProgress.getState().setName(n)
  }
  return (
    <form className="p-desk" onSubmit={(e) => { e.preventDefault(); done(name) }} aria-label="Le guichet">
      <div className="p-ticket paper p-ticket--print" role="group" aria-labelledby="ticket-ask">
        <span className="p-ticket__body">
          <span>
            <span className="p-ticket__kicker">Musée des réussites · 2046</span>
            <label id="ticket-ask" htmlFor="ticket-name" className="p-ticket__title ink">{UI.ticketAsk}</label>
            <input id="ticket-name" ref={input} className="p-input" value={name} maxLength={30} autoComplete="off" spellCheck={false} dir="auto" onChange={(e) => setName(e.target.value)} />
          </span>
        </span>
        <span className="p-ticket__stub" aria-hidden="true">N° 0801</span>
      </div>
      <div className="p-desk__extra">
        <PaperButton type="submit">{UI.ticketPrint}</PaperButton>
        <InkLink onClick={() => done('')}>{UI.pass}</InkLink>
      </div>
    </form>
  )
}

// ---------------------------------------------------------------- the two corners at rest

// ---------------------------------------------------------------- the ticket is the only guide

/** The one handwritten line of the ticket: what to do now. Written only, never read aloud. */
export function useGoal(): string | null {
  const p = useProgress((s) => s.p)
  useRoute() // re-render on every move; the path itself is read below
  const path = location.pathname
  const room = Object.values(rooms).find((r) => r.path === path)
  const n = VISIT.filter((v) => p.phases[v.room] === 'restored').length
  if (room?.id === OFFICE) return 'Écrivez.'
  const visit = room && VISIT.find((v) => v.room === room.id)
  if (visit) {
    const ph = p.phases[visit.room]
    if (ph === 'past') return 'Regardez. Puis touchez 2046.'
    if (ph === 'restored') return 'Ça revient. Continuez.'
    return 'Réparez le souvenir.'
  }
  if (path === '/' && p.ticketed) return n === 0 ? 'Cinq portes. Choisissez.' : n < 5 ? 'Il en manque encore.' : 'Il reste la petite porte.'
  return null
}

export function TicketCorner() {
  const p = useProgress((s) => s.p)
  const goal = useGoal()
  const [nudge, setNudge] = useState(false)
  const last = useRef<string | null>(null)
  // the ticket moves a little when the goal changes: one soft paper sound, never twice for one goal
  useEffect(() => {
    if (!goal || goal === last.current) return
    const first = last.current === null
    last.current = goal
    if (first) return
    setNudge(true)
    sfx('paper')
    const t = setTimeout(() => setNudge(false), 900)
    return () => clearTimeout(t)
  }, [goal])
  // the first time in the hall, after the welcome, the ticket opens by itself for 3 s: this is where help is
  const welcomed = p.heard.includes('welcome:done')
  const atHall = useUi((s) => s.entered) && location.pathname === '/'
  useEffect(() => {
    if (!painted() || !welcomed || !atHall || localStorage.getItem('dc:ticket-taught')) return
    // after the hall's title card (3 s); marked as taught only when it really opens
    const open = setTimeout(() => {
      if (localStorage.getItem('dc:ticket-taught') || useUi.getState().panel) return
      localStorage.setItem('dc:ticket-taught', '1')
      useUi.getState().set({ panel: 'plan' })
      setTimeout(() => useUi.getState().panel === 'plan' && useUi.getState().set({ panel: null }), 3000)
    }, 3600)
    return () => clearTimeout(open)
  }, [welcomed, atHall])
  if (!p.ticketed) return null
  const m = memory(p)
  const n = VISIT.filter((v) => p.phases[v.room] === 'restored').length
  return (
    <div className={`p-corner p-corner--left no-glitch${nudge ? ' is-nudge' : ''}`}>
      <Ticket
        torn
        title={ticketName(p)}
        text={`${UI.memory} ${m} %`}
        aside={
          <span className="p-punches" aria-hidden="true">
            {VISIT.map((v) => <i key={v.room} className={p.phases[v.room] === 'restored' ? 'is-punched' : undefined} />)}
          </span>
        }
        aria-label={`Votre billet. ${goal ?? ''} ${n} salle${n > 1 ? 's' : ''} sur 5 restaurée${n > 1 ? 's' : ''}. Ouvrir le plan.`}
        onClick={() => useUi.getState().set({ panel: 'plan' })}
      />
    </div>
  )
}

export function AudioGuideCorner() {
  const offline = useUi((s) => s.offlineAI)
  return (
    <div className="p-corner p-corner--right no-glitch">
      <button type="button" className="p-audioguide" aria-label={`Audioguide : réglages${offline ? ', le guide parle sans réseau' : ''}`} onClick={() => { useUi.getState().set({ panel: 'settings' }); reaction('settings') }}>
        <span className="p-audioguide__grille" aria-hidden="true" />
        <span className="p-audioguide__num" aria-hidden="true">{offline ? '··' : '46'}</span>
      </button>
    </div>
  )
}

/** Storage blocked: a small honest notice, once. */
export function StorageNotice() {
  const [shown, setShown] = useState(() => !storageWorks())
  useEffect(() => {
    if (!shown) return
    const t = setTimeout(() => setShown(false), 7000)
    return () => clearTimeout(t)
  }, [shown])
  return shown ? <Notice>{UI.storageOff}</Notice> : null
}

// ---------------------------------------------------------------- the folded plan

const CX = 230
const CY = 300
const angle = (i: number) => ((-150 + i * 60) * Math.PI) / 180 - Math.PI / 2

export function FoldedPlan() {
  const open = useUi((s) => s.panel === 'plan')
  const p = useProgress((s) => s.p)
  const goal = useGoal()
  if (!open) return null
  const close = () => useUi.getState().set({ panel: null })
  const here = location.pathname
  const next = suggested(p)
  const restoredN = VISIT.filter((v) => p.phases[v.room] === 'restored').length
  return (
    <HeldSheet title="Plan du musée" labelId="plan-title" onClose={close}>
      {goal && <p className="p-plan__goal">{goal}</p>}
      <div className="p-plan">
        <svg viewBox="0 0 460 380" aria-hidden="true">
          {Array.from({ length: 22 }, (_, i) => (
            <line key={i} className="p-plan__hatch" x1={i * 22} y1={380} x2={i * 22 + 60} y2={330} />
          ))}
          <circle className="p-plan__engraving" cx={CX} cy={CY} r={70} />
          <circle className="p-plan__engraving" cx={CX} cy={CY} r={64} strokeDasharray="1 5" />
          <path className="p-plan__engraving" d={`M${CX - 12} ${CY + 70} v40 M${CX + 12} ${CY + 70} v40`} />
          <text className="p-plan__label" x={CX} y={CY + 4} textAnchor="middle">Le hall</text>
          {VISIT.map((v, i) => {
            const a = angle(i + 0.5)
            const x = CX + Math.cos(a) * 165
            const y = CY + Math.sin(a) * 165
            const done = p.phases[v.room] === 'restored'
            return (
              <g key={v.room}>
                <line className={done ? 'p-plan__route' : 'p-plan__engraving'} x1={CX + Math.cos(a) * 70} y1={CY + Math.sin(a) * 70} x2={x} y2={y} strokeDasharray={done ? undefined : '3 3'} />
                <rect className={`p-plan__room${here === rooms[v.room].path ? ' is-here' : ''}${done ? ' is-done' : restoredN > 0 ? ' is-missing' : ''}`} x={x - 40} y={y - 15} width={80} height={30} />
                <text className="p-plan__label" x={x} y={y + 4} textAnchor="middle">{`${i + 1}. ${v.title.replace(/^(La|Le|Les|L’) ?/, '')}`}</text>
              </g>
            )
          })}
          <text className="p-plan__label" x={CX + 120} y={CY + 60}>Galerie</text>
          <text className="p-plan__label" x={CX - 165} y={CY + 60}>Privé</text>
        </svg>
        <nav className="p-plan__list" aria-label="Salles du musée">
          <h3>Les cinq salles</h3>
          <ol>
            {VISIT.map((v) => (
              <li key={v.room}>
                <InkLink onClick={() => goToRoom(v.room)} aria-label={`${v.title}. ${phaseLabel(p.phases[v.room])}${v.room === next ? `. ${UI.suggested}` : ''}`}>
                  <span>{v.title}</span>
                  <span aria-hidden="true">{p.phases[v.room] === 'restored' ? '✓' : ''}</span>
                </InkLink>
              </li>
            ))}
          </ol>
          <h3>Ailleurs</h3>
          <ol>
            <li><InkLink onClick={() => { close(); navigate('/galerie') }}>20 ans de Nuit de l’Info</InkLink></li>
            <li><InkLink onClick={() => goToRoom(OFFICE)}>Privé</InkLink></li>
            {here !== '/' && <li><InkLink onClick={() => { close(); navigate('/') }}>{UI.backToHall}</InkLink></li>}
          </ol>
          <p>
            <InkLink onClick={() => useUi.getState().set({ panel: 'carnet' })}>Le carnet (N)</InkLink>
          </p>
        </nav>
      </div>
    </HeldSheet>
  )
}

// ---------------------------------------------------------------- the notebook: one page per restored room

export function Notebook() {
  const open = useUi((s) => s.panel === 'carnet')
  const p = useProgress((s) => s.p)
  if (!open) return null
  const pages = VISIT.filter((v) => p.phases[v.room] === 'restored')
  const fmt = (d: Date | null) => (d ? `${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}, ${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}` : '')
  return (
    <HeldSheet title="Carnet" labelId="carnet-title" onClose={() => useUi.getState().set({ panel: null })}>
      {pages.length === 0 && <p>{UI.notebookEmpty}</p>}
      <div className="p-notebook">
        {pages.map((v) => {
          const d = rememberedAt(p, v.room)
          const choice = p.choices[v.choice]
          return (
            <article key={v.room} className="p-page">
              <MoonIcon phase={0.25 + VISIT.indexOf(v) * 0.15} size={56} />
              <h3>{v.title}</h3>
              <p>{rooms[v.room].oneLine}</p>
              {choice && <p><em>{choice}</em></p>}
              {d && <time dateTime={d.toISOString()}>{fmt(d)}</time>}
            </article>
          )
        })}
      </div>
      {pages.length > 0 && (
        <p className="p-guide__actions">
          <PaperButton onClick={() => print()}>Imprimer</PaperButton>
        </p>
      )}
    </HeldSheet>
  )
}

// ---------------------------------------------------------------- the audio guide: every setting

export function AudioGuide() {
  const open = useUi((s) => s.panel === 'settings')
  const s = useSettings()
  const p = useProgress((x) => x.p)
  if (!open) return null
  const vol = (k: 'volVoice' | 'volFx' | 'volAmbience', label: string) => (
    <label>{label}
      <input type="range" min={0} max={1} step={0.05} value={s[k]} onChange={(e) => s.set({ [k]: Number(e.target.value) })} />
    </label>
  )
  return (
    <HeldSheet title="Audioguide" labelId="guide-title" onClose={() => useUi.getState().set({ panel: null })} className="p-guide">
      <label>Son<input type="checkbox" checked={s.sound} onChange={(e) => { s.set({ sound: e.target.checked }); if (e.target.checked) startHeartbeat(); else { stopAll(); reaction('mute') } }} /></label>
      {vol('volVoice', 'Voix')}
      {vol('volFx', 'Effets')}
      {vol('volAmbience', 'Ambiance')}
      <label>Sous-titres<input type="checkbox" checked={s.subtitles} onChange={(e) => s.set({ subtitles: e.target.checked })} /></label>
      <label>Langue
        <select value={p.language} onChange={(e) => useProgress.getState().setLanguage(e.target.value as typeof p.language)}>
          <option value="fr">Français</option><option value="en">English</option><option value="ar">العربية</option>
        </select>
      </label>
      <label>Effet de 2046
        <select value={p.glitch} onChange={(e) => useProgress.getState().setGlitch(e.target.value as typeof p.glitch)}>
          <option value="normal">Normal</option><option value="doux">Doux</option><option value="arrete">Arrêté</option>
        </select>
      </label>
      <label>Réduire les mouvements<input type="checkbox" checked={s.reducedMotion} onChange={(e) => s.set({ reducedMotion: e.target.checked })} /></label>
      <label>Taille du texte
        <select value={s.textSize} onChange={(e) => s.set({ textSize: Number(e.target.value) as typeof s.textSize })}>
          <option value={1}>100 %</option><option value={1.25}>125 %</option><option value={1.5}>150 %</option><option value={2}>200 %</option>
        </select>
      </label>
      <label>Qualité de l’image
        <select value={s.quality} onChange={(e) => s.set({ quality: e.target.value as typeof s.quality })}>
          <option value="auto">Automatique</option><option value="low">Basse</option><option value="medium">Moyenne</option><option value="high">Haute</option>
        </select>
      </label>
      <p className="p-guide__actions">
        <PaperButton onClick={() => useUi.getState().set({ panel: 'transcript' })}>Transcription</PaperButton>
        <PaperButton onClick={() => navigate('/plan')}>{UI.plain}</PaperButton>
        <PaperButton onClick={() => { if (confirm(UI.restartConfirm)) { useProgress.getState().restart(); useUi.getState().set({ panel: null, entered: false, welcomed: false }); navigate('/') } }}>{UI.restart}</PaperButton>
      </p>
    </HeldSheet>
  )
}

/** Everything said so far, in order: for reading again, for screen readers, without sound. */
export function Transcript() {
  const open = useUi((s) => s.panel === 'transcript')
  const heard = useProgress((s) => s.p.heard)
  if (!open) return null
  const said = heard.filter((id) => lines[id])
  return (
    <HeldSheet title="Transcription" labelId="transcript-title" onClose={() => useUi.getState().set({ panel: null })}>
      {said.length === 0 && <p>{UI.notebookEmpty}</p>}
      <ol className="p-transcript">
        {said.map((id) => (
          <li key={id}><strong>{lines[id].voice === 'narrateur' ? 'Narrateur' : lines[id].voice === 'inspecteur' ? 'Inspecteur' : 'Le guide'}</strong> {lines[id].text}</li>
        ))}
      </ol>
    </HeldSheet>
  )
}

// ---------------------------------------------------------------- at a door of the hall: its plaque

export function DoorPlaque() {
  const station = useCamera((s) => s.station)
  const space = useCamera((s) => s.shotlist?.space)
  const p = useProgress((s) => s.p)
  if (space !== 'hall' || !p.ticketed) return null
  const m = /^d([1-5])$/.exec(station ?? '')
  if (station === 'prive')
    return (
      <aside className="p-plaque paper" aria-labelledby="plaque-title">
        <h2 id="plaque-title" className="ink">Privé</h2>
        <p>Une petite porte, sans plaque. La lumière est allumée derrière.</p>
        <PaperButton onClick={() => enterRoom(OFFICE)}>{UI.enter}</PaperButton>
      </aside>
    )
  if (!m) return null
  const v = VISIT[Number(m[1]) - 1]
  const next = suggested(p)
  return (
    <aside className="p-plaque paper" aria-labelledby="plaque-title">
      <h2 id="plaque-title" className="ink">{v.title}</h2>
      <p>{rooms[v.room].subtitle}</p>
      <p><small>{phaseLabel(p.phases[v.room])}{v.room === next ? ` · ${UI.suggested}` : ''}</small></p>
      <PaperButton onClick={() => enterRoom(v.room)}>{UI.enter}</PaperButton>
      <p><InkLink onClick={() => useCamera.getState().goTo('centre')}>Revenir sous le lustre</InkLink></p>
    </aside>
  )
}

// ---------------------------------------------------------------- the jury menu (?jury=1)

export function JuryMenu() {
  const jury = useProgress((s) => s.jury)
  const [open, setOpen] = useState(false)
  if (!jury) return null
  const go = (room: VisitRoom, phase: 'past' | 'challenge' | 'restored') => {
    const st = useProgress.getState()
    if (phase === 'challenge') st.setPhase(room, 'challenge')
    if (phase === 'restored') st.restore(room)
    useUi.getState().set({ entered: true, welcomed: true })
    if (!useProgress.getState().p.ticketed) st.setName('')
    setOpen(false)
    navigate(`${roomPath(room)}?jury=1`)
  }
  return (
    <nav className={`p-jury paper${open ? ' is-open' : ''}`} aria-label="Menu du jury">
      <InkLink onClick={() => setOpen(!open)} aria-expanded={open}>Jury</InkLink>
      {open && (
        <ol>
          {VISIT.map((v, i) => (
            <li key={v.room}>
              {i + 1}. {v.title} :{' '}
              <InkLink onClick={() => go(v.room, 'past')}>passé</InkLink>{' · '}
              <InkLink onClick={() => go(v.room, 'challenge')}>défi</InkLink>{' · '}
              <InkLink onClick={() => go(v.room, 'restored')}>2046</InkLink>
            </li>
          ))}
          <li><InkLink onClick={() => { setOpen(false); navigate('/galerie?jury=1') }}>Galerie</InkLink></li>
          <li><InkLink onClick={() => { setOpen(false); location.href = `${roomPath(OFFICE)}?jury=1&scene=fin` }}>La fin</InkLink></li>
        </ol>
      )}
    </nav>
  )
}

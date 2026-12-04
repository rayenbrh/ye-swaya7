// The visit (V3): five rooms to restore, choices kept, a letter, a reveal. Pure: no React, no storage.
// Room IDs are the old slots, kept so links and team contracts do not move (prompts-v3/V3.md).

export type TrialId = 'salle-1' | 'salle-2' | 'salle-3'
export type MemoryId = 'passe-1' | 'passe-2' | 'passe-3' | 'futur-1' | 'futur-2' | 'futur-3'
export type RoomId = TrialId | MemoryId
/** kept for the team contract (v1); the visit has no levels any more */
export type Level = 'facile' | 'moyen' | 'difficile'
export type Bit = 0 | 1
export type Language = 'fr' | 'en' | 'ar'
export type GlitchLevel = 'normal' | 'doux' | 'arrete'
/** a room's state: the past, its 2046 door glitching, the challenge, then restored */
export type Phase = 'past' | 'glitch' | 'challenge' | 'restored'
/** the five rooms of the visit, in the suggested order */
export type VisitRoom = 'futur-1' | 'passe-2' | 'futur-2' | 'passe-3' | 'passe-1'
/** the challenge played at each room's door: a team trial or one of ours */
export type ChallengeId = TrialId | 'confinement' | 'chaise'

export interface VisitEntry {
  room: VisitRoom
  title: string
  challenge: ChallengeId
  /** key of the first choice recorded in the room (for the office) */
  choice: string
  /** the hidden fragment */
  fragment: string
}

export const VISIT: VisitEntry[] = [
  { room: 'futur-1', title: 'La Vie connectée', challenge: 'salle-3', choice: 'app', fragment: 'miroir' },
  { room: 'passe-2', title: 'La Santé', challenge: 'confinement', choice: 'year', fragment: 'carnet-vaccin' },
  { room: 'futur-2', title: 'L’IA générative', challenge: 'salle-2', choice: 'word', fragment: 'tasse' },
  { room: 'passe-3', title: 'Le Climat', challenge: 'chaise', choice: 'votes', fragment: 'chaussures' },
  { room: 'passe-1', title: 'Les Hasards heureux', challenge: 'salle-1', choice: 'drawer', fragment: 'badge-2031' },
]
export const VISIT_ROOMS: VisitRoom[] = VISIT.map((v) => v.room)
export const OFFICE: MemoryId = 'futur-3'
export const TRIALS: TrialId[] = ['salle-1', 'salle-2', 'salle-3']
export const ROOMS: RoomId[] = ['salle-1', 'passe-1', 'futur-1', 'salle-2', 'passe-2', 'futur-2', 'salle-3', 'passe-3', 'futur-3']
export const NAME_MAX = 30
export const LETTER_MAX = 500
export const DEFAULT_NAME = 'Visiteur'

export const entryOf = (room: RoomId) => VISIT.find((v) => v.room === room) ?? null
export const isVisitRoom = (id: string): id is VisitRoom => (VISIT_ROOMS as string[]).includes(id)
/** the room whose door a team trial guards: /salle/1..3 opens it on its challenge */
export const roomOfTrial = (t: TrialId): VisitRoom => VISIT.find((v) => v.challenge === t)!.room
export const kindOf = (id: RoomId): 'trial' | 'passe' | 'futur' => (id.startsWith('salle') ? 'trial' : id.startsWith('passe') ? 'passe' : 'futur')

export interface Letter {
  text: string
  /** id of the chosen action card, or null */
  card: string | null
  /** ISO date of the seal */
  date: string
}

export interface Progress {
  version: 3
  /** the name on the ticket ('' = not given) */
  name: string
  /** asked at the ticket desk (given or skipped) */
  ticketed: boolean
  phases: Record<VisitRoom, Phase>
  /** first value only, per key */
  choices: Record<string, string>
  fragments: string[]
  /** rooms walked into */
  seen: RoomId[]
  gallery: boolean
  letter: Letter | null
  /** the old letter was handed over */
  revealed: boolean
  language: Language
  glitch: GlitchLevel
  /** lines and one-time things already heard */
  heard: string[]
  /** resume: last room and its phase are in `phases` */
  lastRoom: RoomId | null
  arrivedAt: string
}

export function initialProgress(now = new Date()): Progress {
  return {
    version: 3,
    name: '',
    ticketed: false,
    phases: { 'futur-1': 'past', 'passe-2': 'past', 'futur-2': 'past', 'passe-3': 'past', 'passe-1': 'past' },
    choices: {},
    fragments: [],
    seen: [],
    gallery: false,
    letter: null,
    revealed: false,
    language: 'fr',
    glitch: 'normal',
    heard: [],
    lastRoom: null,
    arrivedAt: now.toISOString(),
  }
}

/** 0 to 100: twenty per restored room. It is the chandelier and the punches of the ticket. */
export const memory = (p: Progress) => VISIT_ROOMS.filter((r) => p.phases[r] === 'restored').length * 20
export const restored = (p: Progress, r: RoomId) => isVisitRoom(r) && p.phases[r] === 'restored'

const ORDER: Phase[] = ['past', 'glitch', 'challenge', 'restored']
/** Phases only go forward (restored stays restored). */
export function setPhase(p: Progress, room: VisitRoom, phase: Phase): Progress {
  if (ORDER.indexOf(phase) <= ORDER.indexOf(p.phases[room])) return p
  return { ...p, phases: { ...p.phases, [room]: phase } }
}

/** Keeps the first value only. */
export function recordChoice(p: Progress, key: string, value: string): Progress {
  if (key in p.choices || !value) return p
  return { ...p, choices: { ...p.choices, [key]: value.slice(0, 80) } }
}

export function addFragment(p: Progress, id: string): Progress {
  return p.fragments.includes(id) ? p : { ...p, fragments: [...p.fragments, id] }
}

export function seeRoom(p: Progress, id: RoomId): Progress {
  const seen = p.seen.includes(id) ? p.seen : [...p.seen, id]
  return seen === p.seen && p.lastRoom === id ? p : { ...p, seen, lastRoom: id }
}

/** The name on the ticket: trimmed, at most 30 characters, plain text. */
export function cleanName(s: string): string {
  // eslint-disable-next-line no-control-regex
  return s.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, NAME_MAX)
}
export const ticketName = (p: Progress) => p.name || DEFAULT_NAME
/** the signature of the old letter */
export const signature = (p: Progress) => p.name || 'Un visiteur, 2026'

export function writeLetter(p: Progress, text: string, card: string | null, now = new Date()): Progress {
  if (p.letter) return p
  // eslint-disable-next-line no-control-regex
  return { ...p, letter: { text: text.replace(/[\u0000-\u0008]/g, '').slice(0, LETTER_MAX), card, date: now.toISOString() } }
}

/** For the jury: every missing choice gets a plausible default, so the office is never empty. */
export function juryDefaults(p: Progress): Progress {
  const d: Record<string, string> = { app: 'Tenir la tablette droite', year: '2020', word: 'demain', votes: 'pour,pourquoi,pour', drawer: 'Un statut, puis un message' }
  let next = p
  for (const [k, v] of Object.entries(d)) next = recordChoice(next, k, v)
  return next
}

// ---------- persistence ----------

export const STORAGE_KEY = 'dernier-croissant:visit:v3'
/** older saves: removed on load */
export const OLD_STORAGE_KEYS = ['dernier-croissant:progress:v1', 'dernier-croissant:progress:v2']

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')
const oneOf = <T extends string>(v: unknown, list: readonly T[]): v is T => typeof v === 'string' && (list as readonly string[]).includes(v)

/** Validates saved data. Returns null if anything is damaged: the caller restarts cleanly. */
export function parseProgress(raw: string | null): Progress | null {
  if (!raw) return null
  let d: unknown
  try {
    d = JSON.parse(raw)
  } catch {
    return null
  }
  if (!isObj(d) || d.version !== 3) return null
  if (typeof d.name !== 'string' || d.name.length > NAME_MAX || typeof d.ticketed !== 'boolean') return null
  const ph = d.phases
  if (!isObj(ph) || !VISIT_ROOMS.every((r) => oneOf(ph[r], ORDER))) return null
  if (!isObj(d.choices) || !Object.values(d.choices).every((v) => typeof v === 'string')) return null
  if (!isStrArr(d.fragments) || !isStrArr(d.seen) || !isStrArr(d.heard)) return null
  if (!d.seen.every((r) => (ROOMS as string[]).includes(r))) return null
  if (typeof d.gallery !== 'boolean' || typeof d.revealed !== 'boolean') return null
  const l = d.letter
  if (!(l === null || (isObj(l) && typeof l.text === 'string' && l.text.length <= LETTER_MAX && (l.card === null || typeof l.card === 'string') && typeof l.date === 'string'))) return null
  if (!oneOf(d.language, ['fr', 'en', 'ar'] as const) || !oneOf(d.glitch, ['normal', 'doux', 'arrete'] as const)) return null
  if (!(d.lastRoom === null || (ROOMS as string[]).includes(d.lastRoom as string))) return null
  if (typeof d.arrivedAt !== 'string') return null
  return d as unknown as Progress
}

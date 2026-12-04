// The museum core. The only code that writes saved progress.
import { create } from 'zustand'
import {
  addFragment,
  cleanName,
  initialProgress,
  isVisitRoom,
  juryDefaults,
  OLD_STORAGE_KEYS,
  parseProgress,
  recordChoice,
  seeRoom,
  setPhase,
  STORAGE_KEY,
  writeLetter,
  type GlitchLevel,
  type Language,
  type Phase,
  type Progress,
  type RoomId,
  type VisitRoom,
} from './progress'

const isDev = () => typeof location !== 'undefined' && location.pathname.startsWith('/dev/')
const storageKey = () => (isDev() ? `dev:${STORAGE_KEY}` : STORAGE_KEY)

function safeStorage(): Storage | null {
  try {
    const s = window.localStorage
    const k = '__dc_test__'
    s.setItem(k, '1')
    s.removeItem(k)
    return s
  } catch {
    return null
  }
}

/** false when the browser blocks storage: the visit then lives in memory only (a small notice says so) */
export const storageWorks = () => typeof window !== 'undefined' && safeStorage() !== null

const jury = () => typeof location !== 'undefined' && new URLSearchParams(location.search).get('jury') === '1'

function load(): Progress {
  const s = typeof window === 'undefined' ? null : safeStorage()
  // saves from older stories cannot be read: they are dropped and the visit starts again
  OLD_STORAGE_KEYS.forEach((k) => {
    s?.removeItem(k)
    s?.removeItem(`dev:${k}`)
  })
  const p = parseProgress(s?.getItem(storageKey()) ?? null) ?? initialProgress()
  return jury() ? juryDefaults(p) : p
}

function save(p: Progress) {
  try {
    safeStorage()?.setItem(storageKey(), JSON.stringify(p))
  } catch {
    /* storage full or blocked: the visit continues in memory */
  }
}

/** The date and hour a room was restored, kept as `at:<room>:<iso>` in `heard` (notebook, office). */
function stamp(p: Progress, id: RoomId): Progress {
  if (p.heard.some((h) => h.startsWith(`at:${id}:`))) return p
  return { ...p, heard: [...p.heard, `at:${id}:${new Date().toISOString()}`] }
}

export function rememberedAt(p: Progress, id: RoomId): Date | null {
  const h = p.heard.find((x) => x.startsWith(`at:${id}:`))
  return h ? new Date(h.slice(`at:${id}:`.length)) : null
}

interface ProgressStore {
  p: Progress
  /** jury mode (?jury=1): the menu of every part, defaults for missing choices */
  jury: boolean
  setName(name: string): void
  setPhase(room: VisitRoom, phase: Phase): void
  /** the challenge was won, left or crashed: the memory comes back either way */
  restore(room: VisitRoom): void
  choose(key: string, value: string): void
  fragment(id: string): void
  see(id: RoomId): void
  galleryVisited(): void
  writeLetter(text: string, card: string | null): void
  reveal(): void
  setLanguage(l: Language): void
  setGlitch(g: GlitchLevel): void
  hear(id: string): void
  /** « Nouvelle visite »: the only real reset */
  restart(): void
}

export const useProgress = create<ProgressStore>((set, get) => {
  const update = (fn: (p: Progress) => Progress) => {
    const next = fn(get().p)
    if (next === get().p) return
    save(next)
    set({ p: next })
  }
  return {
    p: load(),
    jury: jury(),
    setName: (name) => update((p) => ({ ...p, name: cleanName(name), ticketed: true })),
    setPhase: (room, phase) => update((p) => setPhase(p, room, phase)),
    restore: (room) => update((p) => stamp(setPhase(p, room, 'restored'), room)),
    choose: (key, value) => update((p) => recordChoice(p, key, value)),
    fragment: (id) => update((p) => addFragment(p, id)),
    see: (id) => update((p) => seeRoom(p, id)),
    galleryVisited: () => update((p) => (p.gallery ? p : { ...p, gallery: true })),
    writeLetter: (text, card) => update((p) => writeLetter(p, text, card)),
    reveal: () => update((p) => (p.revealed ? p : { ...p, revealed: true })),
    setLanguage: (language) => update((p) => (p.language === language ? p : { ...p, language })),
    setGlitch: (glitch) => update((p) => (p.glitch === glitch ? p : { ...p, glitch })),
    hear: (id) => update((p) => (p.heard.includes(id) ? p : { ...p, heard: [...p.heard, id] })),
    restart: () => {
      const p = initialProgress()
      save(p)
      set({ p })
    },
  }
})

export const isRoom = (id: string): id is VisitRoom => isVisitRoom(id)

// ---------- settings ----------

export interface Settings {
  sound: boolean
  reducedMotion: boolean
  reducedEffects: boolean
  timer: boolean
  quality: 'auto' | 'low' | 'medium' | 'high'
  textSize: 1 | 1.25 | 1.5 | 2
  /** room 2: typing rhythm used as a weak clue */
  typingClues: boolean
  /** warning screen already accepted */
  warned: boolean
  /** three volumes, 0..1 */
  volVoice: number
  volFx: number
  volAmbience: number
  subtitles: boolean
}

const SETTINGS_KEY = 'dernier-croissant:settings:v2'
const prefersReduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export const defaultSettings = (): Settings => ({
  sound: false,
  reducedMotion: prefersReduced(),
  reducedEffects: prefersReduced(),
  timer: true,
  quality: 'auto',
  textSize: 1,
  typingClues: true,
  warned: false,
  volVoice: 1,
  volFx: 0.8,
  volAmbience: 0.7,
  subtitles: true,
})

/** the sound choice from the last visit: browsers block audio until a click, so it is switched back on at the first click (Entrer) */
export let soundWanted = false

function loadSettings(): Settings {
  const d = defaultSettings()
  try {
    const raw = safeStorage()?.getItem(SETTINGS_KEY)
    if (!raw) return d
    const s = JSON.parse(raw)
    if (typeof s !== 'object' || s === null) return d
    delete s.mascot
    soundWanted = s.sound === true
    return { ...d, ...s, sound: false }
  } catch {
    return d
  }
}

interface SettingsStore extends Settings {
  set(patch: Partial<Settings>): void
}

export const useSettings = create<SettingsStore>((set, get) => {
  const persist = () => {
    try {
      const data: Partial<SettingsStore> = { ...get() }
      delete data.set
      safeStorage()?.setItem(SETTINGS_KEY, JSON.stringify(data))
    } catch {
      /* ignore */
    }
  }
  return {
    ...loadSettings(),
    set: (patch) => {
      set(patch)
      persist()
    },
  }
})

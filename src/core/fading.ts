// The fading engine. Pure: no React, no three. Each exhibit has a memory from 1 to FLOOR.
// It falls only in the space where the visitor is, only when nobody looks at it, and pauses while reading,
// while a dialogue is open, while the tab is hidden. Looking at it (or holding the lamp) brings it back.
import type { Fading } from './progress'

export const FLOOR = 0.15
/** seconds for a full fade from 1 to FLOOR */
export const FADE_SECONDS: Record<Fading, number> = { normale: 90, lente: 240, arretee: Infinity }
/** restoring: 450 ms to answer, then it settles over 900 ms */
export const RESTORE = { delay: 0.45, settle: 0.9 }
/** a gaze held this long connects the exhibit (a lit thread) */
export const LOOK_CONNECT = 0.6

export interface Exhibit {
  id: string
  space: string
  memory: number
  /** seconds the gaze has been on it, 0 when not looked at */
  looked: number
}

export interface FadeContext {
  space: string
  fading: Fading
  reducedMotion: boolean
  /** reading a cartel, a dialogue open, the tab hidden: nothing fades */
  paused: boolean
  /** id of the exhibit under the gaze (or lit by the lamp), or null */
  looking: string | null
}

export function exhibit(id: string, space: string, memory = 1): Exhibit {
  return { id, space, memory, looked: 0 }
}

/** One step of `dt` seconds. Returns a new exhibit (or the same one when nothing changed). */
export function step(e: Exhibit, ctx: FadeContext, dt: number): Exhibit {
  if (e.space !== ctx.space) return e.looked ? { ...e, looked: 0 } : e
  if (ctx.looking === e.id) {
    const looked = e.looked + dt
    if (looked < RESTORE.delay) return { ...e, looked }
    // eased: fast at first, settling softly
    const k = 1 - Math.exp(-dt / (RESTORE.settle / 3))
    const memory = Math.min(1, e.memory + (1 - e.memory) * k + dt * 0.02)
    return { ...e, looked, memory: memory > 0.999 ? 1 : memory }
  }
  const looked = 0
  const seconds = ctx.reducedMotion ? Infinity : FADE_SECONDS[ctx.fading]
  if (ctx.paused || !Number.isFinite(seconds)) return e.looked ? { ...e, looked } : e
  const memory = Math.max(FLOOR, e.memory - (dt * (1 - FLOOR)) / seconds)
  if (memory === e.memory && e.looked === looked) return e
  return { ...e, memory, looked }
}

/** The words of a cartel as they go: one by one, nouns (long words) last. Screen readers always get the full text. */
export function fadeWords(text: string, memory: number): string {
  const words = text.split(' ')
  const lost = Math.round((1 - memory) / (1 - FLOOR) * words.length * 0.7)
  if (lost <= 0) return text
  // shorter words go first; ties broken by position so the result is stable
  const order = words.map((w, i) => ({ i, n: w.replace(/[^\p{L}]/gu, '').length })).sort((a, b) => a.n - b.n || b.i - a.i)
  const gone = new Set(order.slice(0, lost).map((o) => o.i))
  return words.map((w, i) => (gone.has(i) ? ' '.repeat(Math.max(1, w.length)) : w)).join(' ')
}

/** Is the direction to `to` within `cone` radians of the camera's forward vector? */
export function inGaze(eye: [number, number, number], forward: [number, number, number], to: [number, number, number], cone = 0.16): boolean {
  const d = [to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]]
  const l = Math.hypot(d[0], d[1], d[2]) || 1
  const f = Math.hypot(forward[0], forward[1], forward[2]) || 1
  const cos = (d[0] * forward[0] + d[1] * forward[1] + d[2] * forward[2]) / (l * f)
  return cos > Math.cos(cone)
}

// Reaction engine (pure): an event → at most one line. Each line once per visit, 9 s between two,
// a higher priority may interrupt a lower one, nothing when muted. An empty pool is silence.
// Two pools: the butler's, and a sober one for the Health and Climate rooms (never a joke there).

export type ReactionEvent = 'door' | 'failed' | 'left' | 'completed' | 'click-same' | 'again' | 'fast' | 'back' | 'hover' | 'look' | 'object' | 'fragment' | 'still20' | 'still60' | 'skip' | 'mute' | 'settings' | 'tab'

interface Pool {
  /** said in this order, one per event */
  ids: string[]
  /** higher wins */
  priority: number
}

export const POOL: Record<ReactionEvent, Pool> = {
  door: { ids: [], priority: 5 },
  completed: { ids: ['re-done', 're-done-2', 're-done-3'], priority: 5 },
  failed: { ids: ['re-failed'], priority: 5 },
  left: { ids: ['re-left', 're-left-2'], priority: 5 },
  fragment: { ids: ['re-frag', 're-frag-2'], priority: 5 },
  'click-same': { ids: ['re-same', 're-same-2'], priority: 4 },
  again: { ids: ['re-again', 're-again-2'], priority: 4 },
  skip: { ids: ['re-skip', 're-skip-2', 're-skip-3'], priority: 4 },
  mute: { ids: ['re-mute'], priority: 4 },
  settings: { ids: ['re-settings', 're-settings-2'], priority: 4 },
  tab: { ids: ['re-tab', 're-tab-2'], priority: 4 },
  fast: { ids: ['re-fast', 're-fast-2'], priority: 3 },
  back: { ids: ['re-back', 're-back-2'], priority: 3 },
  object: { ids: ['re-object', 're-object-2'], priority: 2 },
  hover: { ids: ['re-hover', 're-hover-2'], priority: 2 },
  look: { ids: ['re-look', 're-look-2'], priority: 1 },
  still20: { ids: ['re-still20', 're-still20-2', 're-still20-3'], priority: 0 },
  still60: { ids: ['re-still60'], priority: 0 },
}

export const SOBER_POOL: Partial<Record<ReactionEvent, Pool>> = {
  completed: { ids: ['so-done'], priority: 5 },
  left: { ids: ['so-left'], priority: 5 },
  failed: { ids: ['so-left'], priority: 5 },
  again: { ids: ['so-again'], priority: 4 },
  skip: { ids: ['so-skip'], priority: 4 },
  tab: { ids: ['so-tab'], priority: 4 },
  still20: { ids: ['so-still'], priority: 0 },
}

export const COOLDOWN = 9

export interface ReactionContext {
  /** seconds */
  now: number
  lastAt: number
  muted: boolean
  /** id of the line being said, if any */
  speaking: string | null
  /** lines already said in this visit */
  heard: string[]
  /** the Health and Climate rooms */
  sober?: boolean
}

const priorityOf = (id: string | null) => {
  if (!id) return -1
  const e = [...Object.values(POOL), ...Object.values(SOBER_POOL)].find((x) => x.ids.includes(id))
  // story lines (not reactions) are never interrupted
  return e ? e.priority : 99
}

export function pickReaction(e: ReactionEvent, c: ReactionContext): string | null {
  const pool = c.sober ? SOBER_POOL[e] : POOL[e]
  const id = pool?.ids.find((x) => !c.heard.includes(x))
  if (!pool || !id || c.muted) return null
  if (c.now - c.lastAt < COOLDOWN) return null
  if (c.speaking && priorityOf(c.speaking) >= pool.priority) return null
  return id
}

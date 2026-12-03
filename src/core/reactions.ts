// Reaction engine (pure): an event → at most one line. Each line once per visit, 9 s between two,
// a higher priority may interrupt a lower one, nothing when muted. An empty pool is silence.

export type ReactionEvent = 'door' | 'failed' | 'left' | 'completed' | 'click-same' | 'again' | 'fast' | 'back' | 'hover' | 'look' | 'still20' | 'still60' | 'skip' | 'mute' | 'settings' | 'tab'

/** event → line id and priority (higher wins) */
export const POOL: Record<ReactionEvent, { id: string; priority: number }> = {
  door: { id: '', priority: 5 },
  completed: { id: 're-done', priority: 5 },
  failed: { id: 're-failed', priority: 5 },
  left: { id: 're-left', priority: 5 },
  'click-same': { id: 're-same', priority: 4 },
  again: { id: 're-again', priority: 4 },
  skip: { id: 're-skip', priority: 4 },
  mute: { id: 're-mute', priority: 4 },
  settings: { id: 're-settings', priority: 4 },
  tab: { id: 're-tab', priority: 4 },
  fast: { id: 're-fast', priority: 3 },
  back: { id: 're-back', priority: 3 },
  hover: { id: 're-hover', priority: 2 },
  look: { id: 're-look', priority: 1 },
  still20: { id: 're-still20', priority: 0 },
  still60: { id: 're-still60', priority: 0 },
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
}

const priorityOf = (id: string | null) => {
  if (!id) return -1
  const e = Object.values(POOL).find((x) => x.id === id)
  // story lines (not reactions) are never interrupted
  return e ? e.priority : 99
}

export function pickReaction(e: ReactionEvent, c: ReactionContext): string | null {
  const r = POOL[e]
  if (!r.id || c.muted || c.heard.includes(r.id)) return null
  if (c.now - c.lastAt < COOLDOWN) return null
  if (c.speaking && priorityOf(c.speaking) >= r.priority) return null
  return r.id
}

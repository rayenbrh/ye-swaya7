// The guide reacts to what the visitor does. Pure pool and rules (core/reactions.ts), wired here to speak.
import { roomPath } from '../core/router'
import { pickReaction, type ReactionEvent } from '../core/reactions'
import { speak } from '../core/speak'
import { useProgress } from '../core/store'
import { useUi } from '../core/ui'

let lastAt = -Infinity
let muted = false

const SOBER_PATHS = [roomPath('passe-2'), roomPath('passe-3')]

/** Rooms or moments where the guide keeps quiet: a challenge, the sad halves, the letter onwards. */
export function muteReactions(on: boolean) {
  muted = on
}

/** Tries to say the line for an event. Silent if the pool is empty, on cooldown, muted or something is speaking. */
export function reaction(e: ReactionEvent) {
  const p = useProgress.getState().p
  const ui = useUi.getState()
  const id = pickReaction(e, { now: performance.now() / 1000, lastAt, muted, speaking: ui.subtitle?.id ?? null, heard: p.heard, sober: SOBER_PATHS.includes(location.pathname) })
  if (!id) return
  lastAt = performance.now() / 1000
  void speak(id)
}

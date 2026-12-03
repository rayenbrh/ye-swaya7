// Going into rooms. Every door opens (V3): the guide only suggests an order.
import type { RoomId } from '../core/progress'
import { navigate, roomPath } from '../core/router'
import { sfx } from '../core/audio'

/** The state of a room, in words (plan, plaques). */
export const phaseLabel = (p: string) =>
  p === 'restored' ? 'Restauré' : p === 'challenge' ? 'En cours' : p === 'glitch' ? '2046 s’efface' : 'À visiter'

export function enterRoom(id: RoomId) {
  sfx('door')
  navigate(roomPath(id))
}

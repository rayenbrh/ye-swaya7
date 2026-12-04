// Going into rooms. Every door opens, except « Privé »: it waits for the five memories.
import { memory, OFFICE, type RoomId } from '../core/progress'
import { navigate, roomPath } from '../core/router'
import { sfx } from '../core/audio'
import { speak } from '../core/speak'
import { useProgress } from '../core/store'

/** The state of a room, in words (plan, plaques). */
export const phaseLabel = (p: string) =>
  p === 'restored' ? 'Restauré' : p === 'challenge' ? 'En cours' : p === 'glitch' ? '2046 s’efface' : 'À visiter'

/** The office opens at 100 %. The jury, and a visitor who already wrote the letter, go in at any time. */
export function isOfficeOpen() {
  const { p, jury } = useProgress.getState()
  return jury || !!p.letter || memory(p) >= 100
}

export function enterRoom(id: RoomId) {
  if (id === OFFICE && !isOfficeOpen()) {
    sfx('fail')
    void speak('prive-ferme')
    return
  }
  sfx('door')
  navigate(roomPath(id))
}

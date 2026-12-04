import type { RoomId, VisitRoom } from '../core/progress'

/** where the visitor is: outside, the hall, the gallery, or a room */
export type SpaceId = 'exterior' | 'hall' | 'galerie' | RoomId

/** Visit order → painted room index (1..5). */
export const ROOM_N: Record<VisitRoom, 1 | 2 | 3 | 4 | 5> = {
  'futur-1': 1,
  'passe-2': 2,
  'futur-2': 3,
  'passe-3': 4,
  'passe-1': 5,
}

/** Dark gradient fallbacks when `/painted/<name>.webp|jpg` is missing. */
export const SPACE_TINT: Record<string, [string, string]> = {
  exterior: ['#07060c', '#1a1420'],
  hall: ['#0a0806', '#2a1c14'],
  office: ['#080604', '#1e1810'],
  galerie: ['#0a0810', '#1a1820'],
  'r1-past': ['#0a0808', '#2a1810'],
  'r1-2046': ['#12100c', '#3a2e22'],
  'r2-past': ['#06080c', '#1a2030'],
  'r2-2046': ['#10140e', '#2a3228'],
  'r3-past': ['#08060a', '#1a1018'],
  'r3-2046': ['#0c0a08', '#2a2018'],
  'r4-past': ['#060a0e', '#142028'],
  'r4-2046': ['#0a1014', '#1a2830'],
  'r5-past': ['#0a0806', '#241810'],
  'r5-2046': ['#0c0a08', '#201810'],
}

export function roomImageKey(n: 1 | 2 | 3 | 4 | 5, kind: 'past' | '2046') {
  return `r${n}-${kind}` as const
}

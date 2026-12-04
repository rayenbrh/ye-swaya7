// Every space of the site: its scene, its shots, its light. The SpaceManager shows one at a time.
import type { ComponentType } from 'react'
import { isVisitRoom, ROOMS, VISIT, type RoomId } from '../../core/progress'
import { useProgress } from '../../core/store'
import { rooms } from '../../content/rooms'
import { HALL, beforeDoor } from './hall'
import type { Shotlist, Station, Vec3 } from '../camera/types'
import { axoneStations } from './axone'
import { galerieStations } from './galerie'
import { visitShotlist } from '../../rooms/memoires/useRoomVisit'

export type SpaceId = 'exterior' | 'hall' | 'axone' | 'kit' | 'atmosphere' | 'galerie' | RoomId

export interface Space {
  id: SpaceId
  shotlist: () => Shotlist
  /** light cue played on arrival */
  light: string
  /** room tone (prompt 12) */
  sound?: string
  /** the axone is attached at the origin, heading −Z: arrivals walk out of it */
  entrance: boolean
  /** the colour that reaches into the end of the passage */
  color: string
}

/** Where the visitor came from: back from a room, the hall starts at that wing's door. */
export const spaceMemory: { previous: SpaceId | null } = { previous: null }

/** The hall (V3): the vestibule with the ticket desk, the reveal, the guide, five doors, the gallery, « Privé ». */
function hallShots(): Shotlist {
  const st = (id: string, eye: Vec3, look: Vec3, lens: number, label: string, next: Station['next'] = []): Station => ({ id, eye, look, lens, next, label, headroom: { yaw: 28, pitch: 14 } })
  const doors = HALL.doors.map((d, i) =>
    st(`d${i + 1}`, beforeDoor(i, 6.5), [d.pos[0], 3.4, d.pos[2]], 35, VISIT[i].title, [
      { to: 'centre' },
      ...(i > 0 ? [{ to: `d${i}`, via: [[0.4, 1.6, -21] as Vec3] }] : []),
      ...(i < 4 ? [{ to: `d${i + 2}`, via: [[0.4, 1.6, -21] as Vec3] }] : []),
    ]),
  )
  const g = HALL.gallery
  const pv = HALL.prive.pos
  const stations: Station[] = [
    st('hall-1', [0, 1.6, -3.2], [1.4, 1.9, -19], 35, 'Le guichet', [{ to: 'hall-2', ease: 'reveal', seconds: 4.5 }]),
    st('hall-2', [0, 1.6, -8], [0, 11, -22], 24, 'La salle des Pas perdus', [{ to: 'centre' }, { to: 'hall-1' }]),
    st('centre', [0.8, 1.6, -17], [0, 3.2, -34], 28, 'Sous le lustre', [{ to: 'd3' }, { to: 'd1' }, { to: 'd2' }, { to: 'd4' }, { to: 'd5' }, { to: 'gallery' }, { to: 'prive' }, { to: 'hall-2' }]),
    ...doors,
    st('gallery', [g[0] * 0.55, 1.6, -19 + (g[2] + 19) * 0.55], [g[0], 3, g[2]], 35, 'L’exposition', [{ to: 'centre' }]),
    st('prive', [pv[0] * 0.7, 1.6, -19 + (pv[2] + 19) * 0.7], [pv[0], 1.4, pv[2]], 35, 'Privé', [{ to: 'centre' }]),
  ]
  const from = spaceMemory.previous
  const i = VISIT.findIndex((v) => v.room === from)
  if (i >= 0) {
    // back from a room: at its door, facing the chandelier, which lights its branch
    stations.push(st('back', beforeDoor(i, 1.4), [0, 9, -19], 28, VISIT[i].title, [{ to: 'centre' }, { to: `d${i + 1}` }]))
  }
  return { space: 'hall', start: i >= 0 ? 'back' : startStation(), stations }
}
/** a returning visitor (already welcomed) starts under the chandelier */
const startStation = () => (useProgress.getState().p.heard.includes('welcome:done') ? 'centre' : 'hall-1')

/** Rooms: entrance at the origin, the past half centred at z = −7. */
export const ROOM_CENTER: Vec3 = [0, 0, -7]
function roomShots(id: RoomId): Shotlist {
  if (isVisitRoom(id)) return visitShotlist(id)
  const c = ROOM_CENTER
  const st = (sid: string, eye: Vec3, look: Vec3, lens: number, label: string): Station => ({ id: sid, eye, look, lens, next: [], label })
  const list = [
    st('in', [0, 1.6, -1.2], [0, 1.4, c[2]], 28, 'L’entrée'),
    st('scene', [0, 1.6, c[2] + 3.6], [0, 1.15, c[2]], 35, 'La scène'),
    st('left', [-2.6, 1.6, c[2] + 2.2], [-3.6, 1.2, c[2] - 1.2], 35, 'Le côté gauche'),
    st('right', [2.6, 1.6, c[2] + 2.2], [3.6, 1.2, c[2] - 1.2], 35, 'Le côté droit'),
  ]
  list[0].next = [{ to: 'scene' }]
  list[1].next = [{ to: 'left' }, { to: 'right' }, { to: 'in' }]
  list[2].next = [{ to: 'scene' }, { to: 'right', via: [[0, 1.6, c[2] + 3]] }]
  list[3].next = [{ to: 'scene' }, { to: 'left', via: [[0, 1.6, c[2] + 3]] }]
  return { space: id, start: 'scene', stations: list }
}

const WING_COLOR = { 1: '#ffb07a', 2: '#9fd6c6', 3: '#c9b8f0' } as const

/** CINEMA C: the causeway and the façade. EXT-0 is high above, for the prologue's descent. */
function exteriorShots(): Shotlist {
  const z = (v: number) => v
  return {
    space: 'exterior',
    start: 'ext-1',
    stations: [
      { id: 'ext-0', eye: [-1.2, 38, 30], look: [0.5, 13, -88], lens: 28, next: [{ to: 'ext-1', ease: 'reveal', seconds: 9 }], arrival: 'still' },
      { id: 'ext-1', eye: [-1.2, 1.1, 4], look: [0.5, 13, -88], lens: 28, next: [{ to: 'ext-2', ease: 'reveal', seconds: 7, via: [[-0.6, 1.6, -12]] }], arrival: 'still', label: 'La chaussée' },
      { id: 'ext-2', eye: [0.6, 1.6, z(-30)], look: [0, 9, -88], lens: 28, next: [{ to: 'ext-3' }], label: 'Le dôme' },
      { id: 'ext-3', eye: [0.4, 1.6, -47], look: [0, 4.2, -66], lens: 32, next: [{ to: 'door', ease: 'heavy' }], label: 'La porte' },
      { id: 'door', eye: [0, 1.65, -57.5], look: [0, 2.5, -66], lens: 35, next: [], label: 'Le seuil' },
    ],
  }
}

export const SPACES: Record<SpaceId, Space> = {
  exterior: { id: 'exterior', shotlist: exteriorShots, light: 'exterior', entrance: false, color: '#ffb95a' },
  hall: { id: 'hall', shotlist: hallShots, light: 'hall', entrance: false, color: '#ffb95a' },
  axone: { id: 'axone', shotlist: () => ({ space: 'axone', start: 'in', stations: axoneStations() }), light: 'axone', entrance: true, color: '#ffb95a' },
  kit: {
    id: 'kit',
    shotlist: () => ({
      space: 'kit',
      start: 'set',
      stations: [
        { id: 'set', eye: [1.2, 1.55, 4.6], look: [-0.3, 1.0, 0], lens: 35, next: [{ to: 'close' }] },
        { id: 'close', eye: [0.4, 1.35, 2.0], look: [-0.6, 1.0, 0], lens: 50, next: [{ to: 'set' }] },
      ],
    }),
    light: 'kit',
    entrance: false,
    color: '#ffb95a',
  },
  atmosphere: {
    id: 'atmosphere',
    shotlist: () => ({
      space: 'atmosphere',
      start: 'study',
      stations: [
        { id: 'study', eye: [1.4, 1.6, 4.2], look: [-0.2, 2.2, -2.6], lens: 28, next: [{ to: 'up' }] },
        { id: 'up', eye: [0.9, 1.5, 1.2], look: [0, 5.5, -3], lens: 24, next: [{ to: 'study' }] },
      ],
    }),
    light: 'brain',
    entrance: false,
    color: '#ffb95a',
  },
  galerie: { id: 'galerie', shotlist: galerieStations, light: 'night', sound: 'galerie', entrance: true, color: '#ffb95a' },
  ...(Object.fromEntries(
    ROOMS.map((id) => [id, { id, shotlist: () => roomShots(id), light: 'night', entrance: true, color: WING_COLOR[rooms[id].branch] }]),
  ) as Record<RoomId, Space>),
}

export type SpaceComponent = ComponentType<{ id: SpaceId }>

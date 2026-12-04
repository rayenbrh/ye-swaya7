// The writing rules (head writer brief): banned words and shapes, word limits, no em dash, no exclamation mark.
import { describe, expect, it } from 'vitest'
import { lines } from '../core/voices'
import { actionCards, expo, memoryRooms, rooms } from './rooms'
import { OPENING, UI } from './texts'

const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, "'")

const BANNED = [
  'decouvrez', 'plongez', 'explorez', 'embarquez', 'voyage', 'aventure', 'experience', 'immersif', 'immersive', 'unique',
  'incroyable', 'fascinant', 'fascinante', 'revolutionner', 'revolutionnaire', 'au coeur de', 'au cœur de', 'veritable',
  'bien plus que', "a l'ere de", 'innovant', 'innovante', 'faconner', 'temoigner', 'un monde ou', 'repousser les limites',
  "l'avenir est entre vos mains",
]
const SHAPES = [/ce n'est pas [^.]*, c'est/, /plus qu'une? [^.]*, une? /]

const roomTexts = () =>
  Object.values(rooms).flatMap((r) => [
    r.title, r.subtitle, r.oneLine, r.fragment,
    ...('archives' in r ? [...r.archives, ...r.futur].flatMap((c) => [c.title, c.text, c.more ?? '', c.who]) : []),
    ...('interaction' in r ? [r.interaction.title, r.interaction.text, r.endScreen ?? ''] : []),
  ])
const all = () => [
  ...roomTexts(),
  ...Object.values(lines).map((l) => l.text),
  ...actionCards().flatMap((a) => [a.title, a.text]),
  ...expo.flatMap((e) => [e.title, e.text]),
  OPENING, ...Object.values(UI),
].filter(Boolean)

describe('writing', () => {
  it('uses no banned word, no em dash, no exclamation mark, no banned shape', () => {
    const bad: string[] = []
    for (const t of all()) {
      const p = ` ${plain(t)} `
      for (const b of BANNED) if (new RegExp(`[^a-z]${plain(b)}[^a-z]`).test(p)) bad.push(`« ${b} » in: ${t}`)
      if (/[—!]/.test(t)) bad.push(`dash or ! in: ${t}`)
      for (const sh of SHAPES) if (sh.test(plain(t))) bad.push(`shape in: ${t}`)
    }
    expect(bad).toEqual([])
  })

  it('keeps every text under its limit', () => {
    const over: string[] = []
    const max = (t: string, n: number, what: string) => words(t) > n && over.push(`${what} (${words(t)} > ${n}): ${t}`)
    for (const r of Object.values(rooms)) {
      max(r.title, 4, 'room title')
      if ('interaction' in r) max(r.interaction.text, 6, 'instruction')
    }
    for (const r of memoryRooms())
      for (const c of [...r.archives, ...r.futur]) {
        max(c.title, 5, 'cartel title')
        max(c.text, 35, 'cartel text')
      }
    // V3: a guide's sentence is 14 words at most
    // the V3.md lines are final as written (r1-past is allowed long)
    // object labels read by the audioguide (c-*) are checked as cartels above, not as spoken sentences
    for (const l of Object.values(lines)) if (l.id !== 'r1-past' && !l.id.startsWith('c-')) for (const sentence of l.text.split(/(?<=[.?…])\s+/)) max(sentence, 14, `line ${l.id}`)
    for (const k of ['enter', 'plain', 'pass', 'backToHall', 'skip', 'restart', 'notFoundButton', 'ticketPrint', 'openDoor', 'challenge', 'restore', 'leave', 'seal', 'walkAgain', 'download'] as const) max(UI[k], 3, `button ${k}`)
    for (const k of ['restoration', 'roomLoading', 'loading', 'restartConfirm', 'aiOffline', 'noWebgl'] as const) max(UI[k], 10, `notice ${k}`)
    expect(over).toEqual([])
  })

  it('a memory room says at most 220 words in the 3D visit', () => {
    const counts = memoryRooms().map((r) => {
      const texts = [r.title, r.subtitle, r.oneLine, r.interaction.title, r.interaction.text, r.endScreen ?? '', ...[...r.archives, ...r.futur].flatMap((c) => [c.title, c.text]), ...r.lines.map((id) => lines[id]?.text ?? '')]
      return { id: r.id, n: texts.reduce((a, t) => a + words(t), 0) }
    })
    for (const c of counts) expect(c.n, c.id).toBeLessThanOrEqual(220)
  })
})

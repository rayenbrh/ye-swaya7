import { describe, expect, it } from 'vitest'
import {
  VISIT_ROOMS, addFragment, cleanName, initialProgress, juryDefaults, memory, parseProgress, recordChoice, roomOfTrial, setPhase, signature, ticketName, writeLetter,
} from './visit'

describe('visit', () => {
  it('counts 20 % per restored room', () => {
    let p = initialProgress()
    expect(memory(p)).toBe(0)
    for (const r of VISIT_ROOMS) p = setPhase(p, r, 'restored')
    expect(memory(p)).toBe(100)
  })

  it('only moves phases forward', () => {
    let p = setPhase(initialProgress(), 'futur-1', 'challenge')
    p = setPhase(p, 'futur-1', 'glitch')
    expect(p.phases['futur-1']).toBe('challenge')
  })

  it('keeps the first choice only', () => {
    let p = recordChoice(initialProgress(), 'app', 'Messages')
    p = recordChoice(p, 'app', 'Photos')
    expect(p.choices.app).toBe('Messages')
  })

  it('cleans the ticket name and falls back', () => {
    expect(cleanName('  <script>alert(1)</script>  ')).toBe('scriptalert(1)/script')
    expect(cleanName('x'.repeat(50))).toHaveLength(30)
    expect(ticketName(initialProgress())).toBe('Visiteur')
    expect(signature(initialProgress())).toBe('Un visiteur, 2026')
    expect(cleanName('نور 🌙')).toBe('نور 🌙')
  })

  it('seals one letter of at most 500 characters', () => {
    const p = writeLetter(initialProgress(), 'a'.repeat(900), 'telephone')
    expect(p.letter!.text).toHaveLength(500)
    expect(writeLetter(p, 'other', null).letter!.text).toHaveLength(500)
  })

  it('maps team trials to their rooms', () => {
    expect(roomOfTrial('salle-3')).toBe('futur-1')
    expect(roomOfTrial('salle-2')).toBe('futur-2')
    expect(roomOfTrial('salle-1')).toBe('passe-1')
  })

  it('fills jury defaults without overwriting', () => {
    const p = juryDefaults(recordChoice(initialProgress(), 'app', 'Cartes'))
    expect(p.choices.app).toBe('Cartes')
    expect(p.choices.word).toBeTruthy()
  })

  it('round-trips through storage and rejects damage', () => {
    const p = addFragment(setPhase(initialProgress(), 'passe-2', 'glitch'), 'miroir')
    expect(parseProgress(JSON.stringify(p))).toEqual(p)
    expect(parseProgress('{"version":2}')).toBeNull()
    expect(parseProgress('not json')).toBeNull()
    expect(parseProgress(JSON.stringify({ ...p, phases: { ...p.phases, 'futur-1': 'lost' } }))).toBeNull()
  })
})

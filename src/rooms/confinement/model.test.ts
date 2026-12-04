import { describe, expect, it } from 'vitest'
import {
  DISTRICTS,
  MAX_TURNS,
  STREETS,
  applyAction,
  canPerform,
  countByStage,
  createInitialState,
  statusLabel,
  visibleStatus,
} from './model'

describe('confinement model', () => {
  it('defines 12 connected districts linked by streets', () => {
    expect(DISTRICTS).toHaveLength(12)
    expect(STREETS.length).toBeGreaterThan(12)
    // BFS connectivity check across all 12 districts
    const visited = new Set<string>([DISTRICTS[0].id])
    const queue = [DISTRICTS[0].id]
    while (queue.length > 0) {
      const curr = queue.shift()!
      const def = DISTRICTS.find((d) => d.id === curr)!
      for (const n of def.neighbors) {
        if (!visited.has(n)) {
          visited.add(n)
          queue.push(n)
        }
      }
    }
    expect(visited.size).toBe(12)
  })

  it('requires genome before vaccine and vaccine before vaccinating a district', () => {
    let s = createInitialState()
    expect(canPerform(s, 'vaccin').ok).toBe(false)
    expect(canPerform(s, 'vacciner', 'canal').ok).toBe(false)
    expect(canPerform(s, 'genome').ok).toBe(false)

    // Sensors reveal silent wastewater traces immediately
    expect(visibleStatus(s, 'canal')).toBe('calme')
    s = applyAction(s, 'capteurs')
    expect(visibleStatus(s, 'canal')).toBe('signal')
    expect(visibleStatus(s, 'marche')).toBe('signal')

    expect(canPerform(s, 'genome').ok).toBe(true)
    expect(canPerform(s, 'vaccin').ok).toBe(false)

    s = applyAction(s, 'genome')
    expect(canPerform(s, 'vaccin').ok).toBe(true)
    expect(canPerform(s, 'vacciner', 'canal').ok).toBe(false)

    s = applyAction(s, 'vaccin')
    expect(canPerform(s, 'vacciner', 'canal').ok).toBe(true)
  })

  it('reaches the best ending (contenue) when sensors, genome, vaccine and ring vaccination are timely', () => {
    let s = createInitialState()
    s = applyAction(s, 'capteurs') // Turn 1
    s = applyAction(s, 'genome') // Turn 2
    s = applyAction(s, 'vaccin') // Turn 3 -> canal spreads to epuration
    s = applyAction(s, 'vacciner', 'canal') // Turn 4
    s = applyAction(s, 'vacciner', 'marche') // Turn 5 -> epuration spreads to port
    s = applyAction(s, 'vacciner', 'epuration') // Turn 6
    s = applyAction(s, 'vacciner', 'port') // Turn 7 -> 0 active remaining

    expect(s.ending).not.toBeNull()
    expect(s.ending?.kind).toBe('contenue')
    expect(s.ending?.turnsUsed).toBeLessThanOrEqual(MAX_TURNS)
    expect(s.ending?.closeNote).toContain('avance')
    expect(countByStage(s).active).toBe(0)
  })

  it('reaches partial containment (ralentie) when sensors are delayed', () => {
    let s = createInitialState()
    s = applyAction(s, 'attendre') // Turn 1: missed early detection
    s = applyAction(s, 'capteurs') // Turn 2: late sensors
    s = applyAction(s, 'genome') // Turn 3
    s = applyAction(s, 'vaccin') // Turn 4
    s = applyAction(s, 'vacciner', 'canal') // Turn 5
    s = applyAction(s, 'vacciner', 'marche') // Turn 6
    s = applyAction(s, 'vacciner', 'epuration') // Turn 7
    s = applyAction(s, 'vacciner', 'parc') // Turn 8

    expect(s.ending).not.toBeNull()
    expect(s.ending?.kind).toBe('ralentie')
    expect(s.ending?.turnsUsed).toBe(8)
    expect(s.ending?.activeCount).toBeGreaterThan(0)
    expect(s.ending?.activeCount).toBeLessThanOrEqual(4)
  })

  it('reaches lockdown ending (confinement) when sensors are never deployed', () => {
    let s = createInitialState()
    s = applyAction(s, 'attendre') // Turn 1: canal & marche turn touche
    s = applyAction(s, 'genome') // Turn 2: both spread unseen
    s = applyAction(s, 'vaccin') // Turn 3: spreads further
    s = applyAction(s, 'vacciner', 'canal') // Turn 4
    s = applyAction(s, 'vacciner', 'marche') // Turn 5
    s = applyAction(s, 'vacciner', 'epuration') // Turn 6
    s = applyAction(s, 'vacciner', 'parc') // Turn 7
    s = applyAction(s, 'vacciner', 'gare') // Turn 8

    expect(s.ending).not.toBeNull()
    expect(s.ending?.kind).toBe('confinement')
    expect(s.ending?.turnsUsed).toBe(8)
  })

  it('provides French word labels for every status without exclamation marks or emoji', () => {
    const labels = [
      statusLabel('calme'),
      statusLabel('signal'),
      statusLabel('touche'),
      statusLabel('protege'),
    ]
    expect(labels).toEqual(['Calme', 'Trace dans les eaux', 'Quartier touché', 'Protégé'])
    let s = createInitialState()
    s = applyAction(s, 'capteurs')
    s = applyAction(s, 'genome')
    s = applyAction(s, 'vaccin')
    s = applyAction(s, 'vacciner', 'canal')
    s = applyAction(s, 'vacciner', 'marche')
    s = applyAction(s, 'vacciner', 'epuration')
    s = applyAction(s, 'vacciner', 'port')
    const allTexts = [...s.log, s.ending!.title, s.ending!.summary, s.ending!.closeNote, s.ending!.note]
    for (const t of allTexts) {
      expect(t).not.toMatch(/[!]/)
    }
  })
})

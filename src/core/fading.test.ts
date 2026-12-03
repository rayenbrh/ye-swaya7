import { describe, expect, it } from 'vitest'
import { FADE_SECONDS, FLOOR, exhibit, fadeWords, inGaze, step, type FadeContext } from './fading'

const ctx = (o: Partial<FadeContext> = {}): FadeContext => ({ space: 'hall', fading: 'normale', reducedMotion: false, paused: false, looking: null, ...o })
const run = (e: ReturnType<typeof exhibit>, c: FadeContext, seconds: number, dt = 0.05) => {
  for (let t = 0; t < seconds; t += dt) e = step(e, c, dt)
  return e
}

describe('fading', () => {
  it('falls in about 90 s (normale) and never below the floor', () => {
    const e = run(exhibit('a', 'hall'), ctx(), FADE_SECONDS.normale / 2)
    expect(e.memory).toBeGreaterThan(0.5)
    expect(e.memory).toBeLessThan(0.65)
    expect(run(e, ctx(), 400).memory).toBe(FLOOR)
  })

  it('is slower when lente, and stops when arretee or with reduced motion', () => {
    expect(run(exhibit('a', 'hall'), ctx({ fading: 'lente' }), 60).memory).toBeGreaterThan(run(exhibit('a', 'hall'), ctx(), 60).memory)
    expect(run(exhibit('a', 'hall'), ctx({ fading: 'arretee' }), 300).memory).toBe(1)
    expect(run(exhibit('a', 'hall'), ctx({ reducedMotion: true }), 300).memory).toBe(1)
  })

  it('only fades in the space where the visitor is, and pauses while reading', () => {
    expect(run(exhibit('a', 'passe-1'), ctx(), 60).memory).toBe(1)
    expect(run(exhibit('a', 'hall'), ctx({ paused: true }), 60).memory).toBe(1)
  })

  it('does not fade while looked at, and comes back after 450 ms', () => {
    const faded = run(exhibit('a', 'hall'), ctx(), 200)
    const brief = run(faded, ctx({ looking: 'a' }), 0.3)
    expect(brief.memory).toBe(faded.memory)
    const back = run(faded, ctx({ looking: 'a' }), 2)
    expect(back.memory).toBeGreaterThan(0.95)
  })

  it('loses short words first, keeps the length of the line', () => {
    const t = 'Une ampoule de vingt watts éclaire le dernier croissant'
    expect(fadeWords(t, 1)).toBe(t)
    const half = fadeWords(t, 0.5)
    expect(half.length).toBe(t.length)
    expect(half).toContain('croissant')
    expect(half).not.toContain(' le ')
  })

  it('knows what is under the gaze', () => {
    expect(inGaze([0, 1.6, 0], [0, 0, -1], [0.3, 1.6, -5])).toBe(true)
    expect(inGaze([0, 1.6, 0], [0, 0, -1], [4, 1.6, -5])).toBe(false)
  })
})

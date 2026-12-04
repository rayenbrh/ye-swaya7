import { describe, expect, it } from 'vitest'
import {
  INITIAL_MODEL_2100,
  MOTIONS,
  castVote,
  createInitialChairState,
  describeModel2100,
  formatVotesForOffice,
  formatVotesNote,
  nextMotion,
  sitDown,
  voteLabel,
} from './model'

describe('chaise model', () => {
  it('requires sitting down before voting on three motions', () => {
    const initial = createInitialChairState()
    expect(initial.seated).toBe(false)
    // Cannot vote while standing
    expect(castVote(initial, 'pour')).toBe(initial)

    const seated = sitDown(initial)
    expect(seated.seated).toBe(true)
    expect(MOTIONS).toHaveLength(3)
  })

  it('updates the 2100 model and records cost/gain for each vote choice', () => {
    let s = sitDown(createInitialChairState())
    s = castVote(s, 'pour')
    expect(s.awaitingNext).toBe(true)
    expect(s.model.shore).toBeGreaterThan(INITIAL_MODEL_2100.shore)
    expect(s.records[0].costAndGain.length).toBeGreaterThan(20)

    // Cannot double-vote before advancing to next motion
    expect(castVote(s, 'contre')).toBe(s)

    s = nextMotion(s)
    expect(s.motionIndex).toBe(1)
    expect(s.awaitingNext).toBe(false)

    s = castVote(s, 'pourquoi')
    s = nextMotion(s)
    s = castVote(s, 'contre')
    s = nextMotion(s)

    expect(s.finished).toBe(true)
    expect(s.votes).toEqual(['pour', 'pourquoi', 'contre'])
    expect(formatVotesForOffice(s.votes)).toBe('pour,pourquoi,contre')
    expect(formatVotesNote(s.votes).length).toBeLessThanOrEqual(140)
  })

  it('produces distinct 2100 states for all-pour vs all-contre vs all-pourquoi', () => {
    const play = (choices: ['pour' | 'contre' | 'pourquoi', 'pour' | 'contre' | 'pourquoi', 'pour' | 'contre' | 'pourquoi']) => {
      let s = sitDown(createInitialChairState())
      for (const c of choices) {
        s = nextMotion(castVote(s, c))
      }
      return s
    }

    const allPour = play(['pour', 'pour', 'pour'])
    const allContre = play(['contre', 'contre', 'contre'])
    const allPourquoi = play(['pourquoi', 'pourquoi', 'pourquoi'])

    expect(allPour.model.shore).toBeGreaterThan(allContre.model.shore)
    expect(allPour.model.trees).toBeGreaterThan(allContre.model.trees)
    expect(allPourquoi.model.litWindows).toBeGreaterThanOrEqual(allContre.model.litWindows)

    const descPour = describeModel2100(allPour.model)
    const descContre = describeModel2100(allContre.model)
    expect(descPour.shoreText).not.toBe(descContre.shoreText)
    expect(descPour.treesText).not.toBe(descContre.treesText)
  })

  it('uses French text with no exclamation marks or emoji across all options and descriptions', () => {
    expect(voteLabel('pourquoi')).toBe('Je demande pourquoi')
    for (const m of MOTIONS) {
      expect(m.title).not.toMatch(/[!]/)
      expect(m.text).not.toMatch(/[!]/)
      for (const opt of Object.values(m.options)) {
        expect(opt.costAndGain).not.toMatch(/[!]/)
      }
    }
    const extremes = [
      { shore: -3, trees: -2, litWindows: 1 },
      { shore: 0, trees: 1, litWindows: 4 },
      { shore: 3, trees: 4, litWindows: 8 },
    ]
    for (const mod of extremes) {
      const d = describeModel2100(mod)
      expect(d.shoreText).not.toMatch(/[!]/)
      expect(d.treesText).not.toMatch(/[!]/)
      expect(d.windowsText).not.toMatch(/[!]/)
    }
  })
})

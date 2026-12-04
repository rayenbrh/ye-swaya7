import { describe, expect, it } from 'vitest'
import { pickReaction, type ReactionContext } from './reactions'

const c = (o: Partial<ReactionContext> = {}): ReactionContext => ({ now: 100, lastAt: 0, muted: false, speaking: null, heard: [], ...o })

describe('reactions', () => {
  it('says a line once per visit', () => {
    expect(pickReaction('hover', c())).toBe('re-hover')
    expect(pickReaction('hover', c({ heard: ['re-hover'] }))).toBe('re-hover-2')
    expect(pickReaction('hover', c({ heard: ['re-hover', 're-hover-2'] }))).toBeNull()
  })
  it('waits 9 s between two lines and stays quiet when muted', () => {
    expect(pickReaction('fast', c({ lastAt: 95 }))).toBeNull()
    expect(pickReaction('fast', c({ muted: true }))).toBeNull()
  })
  it('lets a higher priority interrupt a lower one, never a story line', () => {
    expect(pickReaction('completed', c({ speaking: 're-hover' }))).toBe('re-done')
    expect(pickReaction('hover', c({ speaking: 're-done' }))).toBeNull()
    expect(pickReaction('completed', c({ speaking: 'r1-past' }))).toBeNull()
  })
  it('never jokes in the Health and Climate rooms', () => {
    expect(pickReaction('hover', c({ sober: true }))).toBeNull()
    expect(pickReaction('completed', c({ sober: true }))).toBe('so-done')
  })
  it('an empty pool is silence', () => {
    expect(pickReaction('door', c())).toBeNull()
  })
})

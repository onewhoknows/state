import { describe, it, expect, beforeEach } from 'vitest'
import { state, type ComputedInternal } from './state.ts'
import { resetScheduler } from './resetScheduler.ts'

beforeEach(() => {
  resetScheduler()
})

describe('state', () => {
  it('pendingComputeds is a Set', () => {
    expect(state.pendingComputeds).toBeInstanceOf(Set)
  })

  it('pendingComputeds is empty after reset', () => {
    expect(state.pendingComputeds.size).toBe(0)
  })

  it('isFlushing is false after reset', () => {
    expect(state.isFlushing).toBe(false)
  })
})

describe('ComputedInternal type', () => {
  it('satisfies the shape — fields are accessible', () => {
    const fake: ComputedInternal = {
      __kind: 'computed',
      _depth: 1,
      _peekValue: () => 42,
      _forceRecompute: () => { },
    }
    expect(fake.__kind).toBe('computed')
    expect(fake._depth).toBe(1)
    expect(fake._peekValue()).toBe(42)
    expect(() => fake._forceRecompute()).not.toThrow()
  })
})

import { describe, it, expect, beforeEach } from 'vitest'
import { scheduleRecompute } from './scheduleRecompute.ts'
import { resetScheduler } from './resetScheduler.ts'
import { state, type ComputedInternal } from './state.ts'

function makeFakeComputed(depth = 1): ComputedInternal {
  return {
    __kind: 'computed',
    _depth: depth,
    _peekValue: () => null,
    _forceRecompute: () => { },
  }
}

beforeEach(() => {
  resetScheduler()
})

describe('scheduleRecompute', () => {
  it('adds a computed to pendingComputeds', () => {
    const c = makeFakeComputed()
    scheduleRecompute(c)
    expect(state.pendingComputeds.size).toBe(1)
    expect(state.pendingComputeds.has(c)).toBe(true)
  })

  it('is idempotent — adding the same computed twice yields one entry', () => {
    const c = makeFakeComputed()
    scheduleRecompute(c)
    scheduleRecompute(c)
    expect(state.pendingComputeds.size).toBe(1)
  })

  it('can schedule multiple distinct computeds', () => {
    const c1 = makeFakeComputed(1)
    const c2 = makeFakeComputed(2)
    scheduleRecompute(c1)
    scheduleRecompute(c2)
    expect(state.pendingComputeds.size).toBe(2)
  })
})

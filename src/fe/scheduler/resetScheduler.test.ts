import { describe, it, expect, beforeEach } from 'vitest'
import { resetScheduler } from './resetScheduler.ts'
import { scheduleRecompute } from './scheduleRecompute.ts'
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

describe('resetScheduler', () => {
  it('clears pendingComputeds', () => {
    scheduleRecompute(makeFakeComputed())
    expect(state.pendingComputeds.size).toBe(1)
    resetScheduler()
    expect(state.pendingComputeds.size).toBe(0)
  })

  it('resets the isFlushing flag', () => {
    state.isFlushing = true
    resetScheduler()
    expect(state.isFlushing).toBe(false)
  })

  it('is idempotent', () => {
    resetScheduler()
    resetScheduler()
    expect(state.pendingComputeds.size).toBe(0)
    expect(state.isFlushing).toBe(false)
  })
})

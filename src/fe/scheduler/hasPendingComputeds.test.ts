import { describe, it, expect, beforeEach } from 'vitest'
import { hasPendingComputeds } from './hasPendingComputeds.ts'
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

describe('hasPendingComputeds', () => {
  it('returns false when nothing is pending', () => {
    expect(hasPendingComputeds()).toBe(false)
  })

  it('returns true after scheduleRecompute', () => {
    scheduleRecompute(makeFakeComputed())
    expect(hasPendingComputeds()).toBe(true)
  })

  it('returns false after pendingComputeds are cleared', () => {
    scheduleRecompute(makeFakeComputed())
    state.pendingComputeds.clear()
    expect(hasPendingComputeds()).toBe(false)
  })
})

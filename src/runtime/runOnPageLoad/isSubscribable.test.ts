// src/runtime/runOnPageLoad/isSubscribable.test.ts

import { describe, it, expect } from 'vitest'
import { isSubscribable } from './isSubscribable.ts'
import { signal } from '../../fe/signal.ts'
import { computed } from '../../fe/computed.ts'
import { arr } from '../../fe/arr/arr.ts'

describe('isSubscribable — true for signals/computeds/propSignals', () => {
  it('returns true for a Signal', () => {
    expect(isSubscribable(signal(0))).toBe(true)
  })

  it('returns true for a Computed', () => {
    expect(isSubscribable(computed(() => 0))).toBe(true)
  })

  it('returns true for a PropSignal-shaped object', () => {
    expect(isSubscribable({ __kind: 'propSignal', get: () => 0 })).toBe(true)
  })
})

describe('isSubscribable — false for other state kinds', () => {
  it('returns false for an ArraySignal', () => {
    expect(isSubscribable(arr<number>([]))).toBe(false)
  })

  it('returns false for an ObjectSignal-shaped object', () => {
    expect(isSubscribable({ __kind: 'object', get: () => ({}) })).toBe(false)
  })

  it('returns false for an EachField-shaped object', () => {
    expect(isSubscribable({ __kind: 'eachField', get: () => 'x' })).toBe(false)
  })

  it('returns false for an unknown __kind', () => {
    expect(isSubscribable({ __kind: 'unknown', get: () => 0 })).toBe(false)
  })

  it('returns false for an object with no __kind', () => {
    expect(isSubscribable({ get: () => 0 })).toBe(false)
  })

  it('returns false for an action (a function)', () => {
    const action = Object.assign(() => { }, { __kind: 'action' as const })
    expect(isSubscribable(action)).toBe(false)
  })
})

describe('isSubscribable — false for primitives', () => {
  it('returns false for null', () => {
    expect(isSubscribable(null)).toBe(false)
  })

  it('returns false for undefined', () => {
    expect(isSubscribable(undefined)).toBe(false)
  })

  it('returns false for a string', () => {
    expect(isSubscribable('signal')).toBe(false)
  })

  it('returns false for a number', () => {
    expect(isSubscribable(42)).toBe(false)
  })

  it('returns false for a boolean', () => {
    expect(isSubscribable(true)).toBe(false)
  })

  it('returns false for a function', () => {
    expect(isSubscribable(() => 0)).toBe(false)
  })
})

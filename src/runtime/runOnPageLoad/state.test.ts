// src/runtime/runOnPageLoad/state.test.ts

import { describe, it, expect } from 'vitest'
import { state } from './state.ts'

describe('runOnPageLoad/state', () => {
  it('exposes an hmrObserver property', () => {
    expect(state).toHaveProperty('hmrObserver')
  })

  it('hmrObserver is initialized to null', () => {
    expect(state.hmrObserver).toBeNull()
  })

  it('is a plain object (not a class instance or frozen)', () => {
    expect(Object.getPrototypeOf(state)).toBe(Object.prototype)
    expect(Object.isFrozen(state)).toBe(false)
  })
})

// @vitest-environment jsdom
// src/testing/testState.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { testState } from './testState.ts'
import { signal } from '../fe/signal.ts'
import { register, lookup } from '../runtime/registry.ts'
import { signalsByKey } from '../fe/persist/signalsByKey.ts'

beforeEach(() => {
  testState()
})

describe('testState', () => {
  it('clears the registry', () => {
    const s = Object.assign(signal(0), { __id: 'test.x' } as const)
    register({ x: s })
    expect(lookup('test.x')).toBe(s)
    testState()
    expect(lookup('test.x')).toBeUndefined()
  })

  it('clears signalsByKey', () => {
    signalsByKey.set('k', [])
    expect(signalsByKey.size).toBe(1)
    testState()
    expect(signalsByKey.size).toBe(0)
  })

  it('clears localStorage', () => {
    localStorage.setItem('k', 'v')
    testState()
    expect(localStorage.getItem('k')).toBeNull()
  })

  it('clears sessionStorage', () => {
    sessionStorage.setItem('k', 'v')
    testState()
    expect(sessionStorage.getItem('k')).toBeNull()
  })

  it('is safe when called multiple times', () => {
    expect(() => { testState(); testState() }).not.toThrow()
  })
})

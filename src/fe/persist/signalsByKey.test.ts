// src/fe/persist/signalsByKey.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { signalsByKey } from './signalsByKey.ts'

beforeEach(() => {
  signalsByKey.clear()
})

describe('signalsByKey', () => {
  it('is a Map', () => {
    expect(signalsByKey).toBeInstanceOf(Map)
  })

  it('is empty by default', () => {
    expect(signalsByKey.size).toBe(0)
  })

  it('supports clear()', () => {
    signalsByKey.set('k', [])
    signalsByKey.clear()
    expect(signalsByKey.size).toBe(0)
  })
})

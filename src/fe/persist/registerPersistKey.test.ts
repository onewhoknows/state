// src/fe/persist/registerPersistKey.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { registerPersistKey } from './registerPersistKey.ts'
import { signalsByKey } from './signalsByKey.ts'
import { signal } from '../signal.ts'

beforeEach(() => {
  signalsByKey.clear()
})

describe('registerPersistKey', () => {
  it('adds an entry for a new key', () => {
    const s = signal('')
    registerPersistKey('key', s as any, 'initial')
    const entries = signalsByKey.get('key')
    expect(entries).toHaveLength(1)
    expect(entries![0]!.signal).toBe(s)
    expect(entries![0]!.initial).toBe('initial')
  })

  it('appends to existing entries for the same key', () => {
    const s1 = signal('')
    const s2 = signal('')
    registerPersistKey('key', s1 as any, 'init1')
    registerPersistKey('key', s2 as any, 'init2')
    const entries = signalsByKey.get('key')
    expect(entries).toHaveLength(2)
    expect(entries![0]!.signal).toBe(s1)
    expect(entries![1]!.signal).toBe(s2)
  })
})

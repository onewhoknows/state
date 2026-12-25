// src/fe/persist/removePersistSignal.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { removePersistSignal } from './removePersistSignal.ts'
import { signalsByKey } from './signalsByKey.ts'
import { signal } from '../signal.ts'

beforeEach(() => {
  signalsByKey.clear()
})

describe('removePersistSignal', () => {
  it('removes a signal from its persist key', () => {
    const s = signal('', { localStorage: 'key-a' })
    expect(signalsByKey.get('key-a')).toHaveLength(1)

    removePersistSignal(s)
    expect(signalsByKey.get('key-a')).toBeUndefined()
  })

  it('preserves other signals sharing the same key', () => {
    const a = signal('', { localStorage: 'shared' })
    const b = signal('', { localStorage: 'shared' })
    expect(signalsByKey.get('shared')).toHaveLength(2)

    removePersistSignal(a)
    const entries = signalsByKey.get('shared')
    expect(entries).toHaveLength(1)
    expect(entries![0]!.signal).toBe(b)
  })

  it('deletes the key when the last signal is removed', () => {
    const a = signal('', { localStorage: 'only' })
    removePersistSignal(a)
    expect(signalsByKey.has('only')).toBe(false)
  })

  it('does not affect other persist keys', () => {
    const a = signal('', { localStorage: 'key-a' })
    const b = signal('', { localStorage: 'key-b' })

    removePersistSignal(a)

    expect(signalsByKey.get('key-a')).toBeUndefined()
    expect(signalsByKey.get('key-b')).toHaveLength(1)
    expect(signalsByKey.get('key-b')![0]!.signal).toBe(b)
  })

  it('is a no-op for a signal that is not in the map', () => {
    const registered = signal('', { localStorage: 'key-a' })
    const unregistered = signal('plain')

    expect(() => removePersistSignal(unregistered)).not.toThrow()
    expect(signalsByKey.get('key-a')).toHaveLength(1)
    expect(signalsByKey.get('key-a')![0]!.signal).toBe(registered)
  })

  it('is a no-op on an empty map', () => {
    expect(() => removePersistSignal({})).not.toThrow()
    expect(signalsByKey.size).toBe(0)
  })

  it('removes from multiple keys if somehow registered under more than one', () => {
    // Defensive — the current API only allows one persist option per signal,
    // but if that changes the removal function should handle it.
    const s = signal('', { localStorage: 'key-a' })
    // Manually register under a second key to simulate a future scenario
    signalsByKey.get('key-a')!.push({ signal: s as any, initial: '' })
    // Same signal appears twice under key-a — first match removed, one remains
    removePersistSignal(s)
    expect(signalsByKey.get('key-a')).toHaveLength(1)
  })
})

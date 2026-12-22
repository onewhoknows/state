// @vitest-environment jsdom
// src/fe/persist/handleStorageEvent.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { handleStorageEvent } from './handleStorageEvent.ts'
import { signalsByKey } from './signalsByKey.ts'
import { signal } from '../signal.ts'

beforeEach(() => {
  signalsByKey.clear()
  localStorage.clear()
  sessionStorage.clear()
})

describe('handleStorageEvent', () => {
  it('updates a signal when newValue provides the new value', () => {
    const s = signal('', { localStorage: 'test-key' })
    handleStorageEvent({
      key: 'test-key',
      newValue: JSON.stringify('from-other-tab'),
      storageArea: localStorage,
    })
    expect(s.get()).toBe('from-other-tab')
  })

  it('resets signal to initial when newValue is null (key removed)', () => {
    const s = signal('initial', { localStorage: 'test-key' })
    s.set('modified')
    handleStorageEvent({
      key: 'test-key',
      newValue: null,
      storageArea: localStorage,
    })
    expect(s.get()).toBe('initial')
  })

  it('ignores events with a null key', () => {
    const s = signal('initial', { localStorage: 'test-key' })
    handleStorageEvent({
      key: null,
      newValue: JSON.stringify('ignored'),
      storageArea: localStorage,
    })
    expect(s.get()).toBe('initial')
  })

  it('ignores events from sessionStorage (per-tab, no cross-tab sync)', () => {
    const s = signal('initial', { localStorage: 'test-key' })
    handleStorageEvent({
      key: 'test-key',
      newValue: JSON.stringify('ignored'),
      storageArea: sessionStorage,
    })
    expect(s.get()).toBe('initial')
  })

  it('ignores events for unknown keys', () => {
    signal('initial', { localStorage: 'known-key' })
    expect(() => handleStorageEvent({
      key: 'unknown-key',
      newValue: JSON.stringify('ignored'),
      storageArea: localStorage,
    })).not.toThrow()
  })

  it('ignores events with invalid JSON', () => {
    const s = signal('initial', { localStorage: 'test-key' })
    handleStorageEvent({
      key: 'test-key',
      newValue: 'not valid json',
      storageArea: localStorage,
    })
    expect(s.get()).toBe('initial')
  })
})

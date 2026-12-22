// @vitest-environment jsdom
// src/fe/persist/handleVisibilityChange.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { handleVisibilityChange } from './handleVisibilityChange.ts'
import { signalsByKey } from './signalsByKey.ts'
import { signal } from '../signal.ts'

beforeEach(() => {
  signalsByKey.clear()
  localStorage.clear()
  sessionStorage.clear()
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => 'visible',
  })
})

describe('handleVisibilityChange', () => {
  it('re-reads localStorage and updates signals', () => {
    const s = signal('initial', { localStorage: 'test-key' })
    localStorage.setItem('test-key', JSON.stringify('changed'))
    handleVisibilityChange()
    expect(s.get()).toBe('changed')
  })

  it('resets to initial when localStorage key was removed', () => {
    const s = signal('initial', { localStorage: 'test-key' })
    s.set('modified')
    localStorage.removeItem('test-key')
    handleVisibilityChange()
    expect(s.get()).toBe('initial')
  })

  it('ignores when visibilityState is hidden', () => {
    const s = signal('initial', { localStorage: 'test-key' })
    localStorage.setItem('test-key', JSON.stringify('changed'))
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'hidden',
    })
    handleVisibilityChange()
    expect(s.get()).toBe('initial')
  })

  it('ignores invalid JSON in localStorage', () => {
    const s = signal('initial', { localStorage: 'test-key' })
    localStorage.setItem('test-key', 'not json')
    handleVisibilityChange()
    expect(s.get()).toBe('initial')
  })
})

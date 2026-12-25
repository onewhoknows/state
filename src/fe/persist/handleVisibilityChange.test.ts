// @vitest-environment jsdom
// src/fe/persist/handleVisibilityChange.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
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

  it('flushes pending debounced writes when tab becomes hidden', () => {
    vi.useFakeTimers()
    const s = signal('initial', { localStorage: 'test-key' })
    s.set('first')
    s.set('second')  // pending write

    // localStorage has 'first' (leading edge), but not 'second' yet
    expect(localStorage.getItem('test-key')).toBe('"first"')

    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'hidden',
    })
    handleVisibilityChange()

    // Flushed 'second'
    expect(localStorage.getItem('test-key')).toBe('"second"')
    vi.useRealTimers()
  })

  it('returns early when visibilityState is neither hidden nor visible (defensive)', () => {
    const s = signal('initial', { localStorage: 'test-key' })
    localStorage.setItem('test-key', JSON.stringify('changed'))

    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'prerender',
    })

    handleVisibilityChange()

    // Did not sync — visibilityState was neither 'hidden' nor 'visible'
    expect(s.get()).toBe('initial')
  })
})

// @vitest-environment jsdom

// src/fe/signal-persist.test.ts

import { signal } from './signal.ts'
import { describe, it, expect, beforeEach } from 'vitest'

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe('signal — localStorage persistence', () => {
  it('writes value to localStorage on set', () => {
    const s = signal(0, { localStorage: 'counter' })
    s.set(42)
    expect(localStorage.getItem('counter')).toBe('42')
  })

  it('reads stored value on creation', () => {
    localStorage.setItem('counter', '99')
    const s = signal(0, { localStorage: 'counter' })
    expect(s.get()).toBe(99)
  })

  it('keeps initial value when storage is empty', () => {
    const s = signal(0, { localStorage: 'counter' })
    expect(s.get()).toBe(0)
  })

  it('keeps initial value when storage has invalid JSON', () => {
    localStorage.setItem('counter', 'not json')
    const s = signal(0, { localStorage: 'counter' })
    expect(s.get()).toBe(0)
  })

  it('persists objects via JSON', () => {
    const s = signal<{ x: number; y?: number }>({ x: 1 }, { localStorage: 'obj' })
    s.set({ x: 2, y: 3 })
    expect(JSON.parse(localStorage.getItem('obj')!)).toEqual({ x: 2, y: 3 })
  })

  it('reads objects back from storage', () => {
    localStorage.setItem('obj', JSON.stringify({ x: 5 }))
    const s = signal({ x: 0 }, { localStorage: 'obj' })
    expect(s.get()).toEqual({ x: 5 })
  })

  it('does not write when value is unchanged (Object.is)', () => {
    const s = signal(0, { localStorage: 'counter' })
    s.set(1)
    localStorage.setItem('counter', '999')
    s.set(1)  // no-op
    expect(localStorage.getItem('counter')).toBe('999')
  })
})

describe('signal — sessionStorage persistence', () => {
  it('writes value to sessionStorage on set', () => {
    const s = signal(0, { sessionStorage: 's-counter' })
    s.set(42)
    expect(sessionStorage.getItem('s-counter')).toBe('42')
  })

  it('reads stored value on creation', () => {
    sessionStorage.setItem('s-counter', '99')
    const s = signal(0, { sessionStorage: 's-counter' })
    expect(s.get()).toBe(99)
  })
})

describe('signal — no persistence', () => {
  it('does not touch storage when no options provided', () => {
    const s = signal(0)
    s.set(42)
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
  })

  it('registers the signal for cross-tab storage sync', async () => {
    const { signal } = await import('./signal.ts')
    const { startStorageSync } = await import('./persist/startStorageSync.ts')


    const s = signal('initial', { localStorage: 'sync-test' })
    startStorageSync()

    window.dispatchEvent(new StorageEvent('storage', {
      key: 'sync-test',
      newValue: JSON.stringify('synced'),
      storageArea: localStorage,
    }))

    expect(s.get()).toBe('synced')
  })
})

// @vitest-environment jsdom

// state/src/fe/persist/writePersist.test.ts

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { writePersist, flushPersistWrites } from './writePersist.ts'
import type { PersistInfo } from '../../types.ts'

const info: PersistInfo = { type: 'localStorage', key: 'k' }

describe('writePersist — debouncing', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    sessionStorage.clear()
  })

  afterEach(() => {
    flushPersistWrites()
    vi.useRealTimers()
    localStorage.clear()
    sessionStorage.clear()
  })

  it('writes immediately on first call (leading edge)', () => {
    writePersist(info, 'first')
    expect(localStorage.getItem('k')).toBe('"first"')
  })

  it('coalesces rapid writes within the debounce window', () => {
    writePersist(info, 'first')
    writePersist(info, 'second')
    writePersist(info, 'third')

    // Leading edge wrote 'first'
    expect(localStorage.getItem('k')).toBe('"first"')

    vi.advanceTimersByTime(100)

    // Trailing edge — wrote 'third'
    expect(localStorage.getItem('k')).toBe('"third"')
  })

  it('writes again after the debounce window expires', () => {
    writePersist(info, 'first')
    vi.advanceTimersByTime(150)  // past window

    writePersist(info, 'second')
    expect(localStorage.getItem('k')).toBe('"second"')  // new leading edge
  })

  it('skips trailing write when no further writes occurred during window', () => {
    writePersist(info, 'only')
    vi.advanceTimersByTime(100)
    expect(localStorage.getItem('k')).toBe('"only"')  // no duplicate write

    // Verify no extra write happened — same value still there
    vi.advanceTimersByTime(200)
    expect(localStorage.getItem('k')).toBe('"only"')
  })

  it('flushPersistWrites commits pending value immediately', () => {
    writePersist(info, 'first')
    writePersist(info, 'second')
    expect(localStorage.getItem('k')).toBe('"first"')

    flushPersistWrites()
    expect(localStorage.getItem('k')).toBe('"second"')
  })

  it('flushPersistWrites is idempotent when nothing pending', () => {
    expect(() => flushPersistWrites()).not.toThrow()
  })

  it('tracks separate debounce windows per key', () => {
    const infoA: PersistInfo = { type: 'localStorage', key: 'a' }
    const infoB: PersistInfo = { type: 'localStorage', key: 'b' }

    writePersist(infoA, 'a1')
    writePersist(infoB, 'b1')

    expect(localStorage.getItem('a')).toBe('"a1"')
    expect(localStorage.getItem('b')).toBe('"b1"')

    writePersist(infoA, 'a2')
    expect(localStorage.getItem('a')).toBe('"a1"')  // pending

    vi.advanceTimersByTime(100)
    expect(localStorage.getItem('a')).toBe('"a2"')
  })

  it('tracks separate debounce windows per storage type with same key', () => {
    const localInfo: PersistInfo = { type: 'localStorage', key: 'shared' }
    const sessionInfo: PersistInfo = { type: 'sessionStorage', key: 'shared' }

    writePersist(localInfo, 'local1')
    writePersist(sessionInfo, 'session1')

    expect(localStorage.getItem('shared')).toBe('"local1"')
    expect(sessionStorage.getItem('shared')).toBe('"session1"')
  })

  it('trailing callback is a safe no-op when pending entry is gone (defensive)', () => {
    vi.useRealTimers()

    const capturedCallbacks: Array<() => void> = []
    const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout').mockImplementation(
      ((cb: () => void) => {
        capturedCallbacks.push(cb)
        return 999 as any
      }) as any,
    )

    try {
      writePersist(info, 'v1')
      expect(capturedCallbacks).toHaveLength(1)

      // flushPersistWrites clears the (mock) timeout + deletes the pending entry
      // — our captured callback is now orphaned but still callable
      flushPersistWrites()

      // Manually fire the orphaned callback — pendingWrites is empty → !latest branch
      capturedCallbacks[0]!()

      // No throw, no extra write (already written 'v1' on leading edge)
      expect(localStorage.getItem('k')).toBe('"v1"')
    } finally {
      setTimeoutSpy.mockRestore()
      vi.useFakeTimers()
    }
  })
})

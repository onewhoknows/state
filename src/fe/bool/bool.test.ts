// src/fe/bool/bool.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { bool } from './bool.ts'
import { resetScheduler } from '../scheduler/resetScheduler.ts'
import type { BoolSignal } from '../../types.ts'


beforeEach(() => {
  resetScheduler()
})

describe('bool — construction', () => {
  it('defaults to false', () => {
    expect(bool().get()).toBe(false)
  })

  it('accepts an initial value (true)', () => {
    expect(bool(true).get()).toBe(true)
  })

  it('accepts an initial value (false)', () => {
    expect(bool(false).get()).toBe(false)
  })

  it('has __kind "signal"', () => {
    expect(bool().__kind).toBe('signal')
  })
})

describe('bool — get / set', () => {
  it('set replaces the value', () => {
    const b = bool()
    b.set(true)
    expect(b.get()).toBe(true)
    b.set(false)
    expect(b.get()).toBe(false)
  })

  it('set to same value is a no-op for subscribers', () => {
    const b = bool(false)
    const cb = vi.fn()
    b.subscribe(cb)
    cb.mockClear()

    b.set(false)
    expect(cb).not.toHaveBeenCalled()
  })
})

describe('bool — flip()', () => {
  it('toggles false → true', () => {
    const b = bool()
    b.flip()
    expect(b.get()).toBe(true)
  })

  it('toggles true → false', () => {
    const b = bool(true)
    b.flip()
    expect(b.get()).toBe(false)
  })

  it('multiple flips alternate correctly', () => {
    const b = bool()
    b.flip(); expect(b.get()).toBe(true)
    b.flip(); expect(b.get()).toBe(false)
    b.flip(); expect(b.get()).toBe(true)
  })
})

describe('bool — subscribe()', () => {
  it('fires immediately with the current value on subscribe', () => {
    const b = bool(true)
    const cb = vi.fn()
    b.subscribe(cb)
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(true)
  })

  it('notifies on flip', () => {
    const b = bool()
    const cb = vi.fn()
    b.subscribe(cb)
    cb.mockClear()

    b.flip()
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(true)
  })

  it('notifies on set when value changes', () => {
    const b = bool()
    const cb = vi.fn()
    b.subscribe(cb)
    cb.mockClear()

    b.set(true)
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(true)
  })

  it('multiple subscribers each fire once per flip', () => {
    const b = bool()
    const c1 = vi.fn()
    const c2 = vi.fn()
    b.subscribe(c1)
    b.subscribe(c2)
    c1.mockClear(); c2.mockClear()

    b.flip()
    expect(c1).toHaveBeenCalledTimes(1)
    expect(c2).toHaveBeenCalledTimes(1)
    expect(c1).toHaveBeenCalledWith(true)
    expect(c2).toHaveBeenCalledWith(true)
  })

  it('unsubscribe stops notifications', () => {
    const b = bool()
    const cb = vi.fn()
    const unsub = b.subscribe(cb)
    cb.mockClear()

    unsub()
    b.flip()
    expect(cb).not.toHaveBeenCalled()
  })
})

describe('bool — untrack()', () => {
  it('returns the current value without tracking', () => {
    const b = bool(true)
    expect(b.untrack()).toBe(true)
    b.flip()
    expect(b.untrack()).toBe(false)
  })
})

describe('bool — type compat', () => {
  it('is assignable to Signal<boolean>', () => {
    // Compile-time check — BoolSignal extends Signal<boolean>.
    const b: BoolSignal = bool()
    const asSignal = b as { get(): boolean; set(v: boolean): void }
    expect(asSignal.get()).toBe(false)
  })
})

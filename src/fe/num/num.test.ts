// src/fe/num/num.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { num } from './num.ts'
import { resetScheduler } from '../scheduler/resetScheduler.ts'
import type { NumSignal } from '../../types.ts'


beforeEach(() => {
  resetScheduler()
})

describe('num — construction', () => {
  it('defaults to 0', () => {
    expect(num().get()).toBe(0)
  })

  it('accepts an initial value', () => {
    expect(num(42).get()).toBe(42)
  })

  it('accepts negative initial values', () => {
    expect(num(-7).get()).toBe(-7)
  })

  it('has __kind "signal"', () => {
    expect(num().__kind).toBe('signal')
  })
})

describe('num — add() / sub() defaults (by = 1)', () => {
  it('add() increments by 1 (replaces old inc)', () => {
    const n = num(5)
    n.add()
    expect(n.get()).toBe(6)
  })

  it('sub() decrements by 1 (replaces old dec)', () => {
    const n = num(5)
    n.sub()
    expect(n.get()).toBe(4)
  })

  it('add() on 0 → 1', () => {
    const n = num()
    n.add()
    expect(n.get()).toBe(1)
  })

  it('sub() on 0 → -1', () => {
    const n = num()
    n.sub()
    expect(n.get()).toBe(-1)
  })

  it('multiple add() calls accumulate', () => {
    const n = num()
    n.add(); n.add(); n.add()
    expect(n.get()).toBe(3)
  })

  it('multiple sub() calls accumulate', () => {
    const n = num()
    n.sub(); n.sub(); n.sub()
    expect(n.get()).toBe(-3)
  })

  it('add() then sub() returns to original', () => {
    const n = num(10)
    n.add()
    n.sub()
    expect(n.get()).toBe(10)
  })

  it('add() is equivalent to add(1)', () => {
    const a = num(5)
    const b = num(5)
    a.add()
    b.add(1)
    expect(a.get()).toBe(b.get())
  })

  it('sub() is equivalent to sub(1)', () => {
    const a = num(5)
    const b = num(5)
    a.sub()
    b.sub(1)
    expect(a.get()).toBe(b.get())
  })
})

describe('num — add(by) / sub(by) with explicit values', () => {
  it('add(5) adds 5', () => {
    const n = num(10)
    n.add(5)
    expect(n.get()).toBe(15)
  })

  it('add with negative number subtracts', () => {
    const n = num(10)
    n.add(-3)
    expect(n.get()).toBe(7)
  })

  it('add(0) is a no-op for subscribers', () => {
    const n = num(10)
    const cb = vi.fn()
    n.subscribe(cb)
    cb.mockClear()

    n.add(0)
    expect(cb).not.toHaveBeenCalled()
  })

  it('sub(4) subtracts 4', () => {
    const n = num(10)
    n.sub(4)
    expect(n.get()).toBe(6)
  })

  it('sub with negative number adds', () => {
    const n = num(10)
    n.sub(-3)
    expect(n.get()).toBe(13)
  })

  it('sub(0) is a no-op for subscribers', () => {
    const n = num(10)
    const cb = vi.fn()
    n.subscribe(cb)
    cb.mockClear()

    n.sub(0)
    expect(cb).not.toHaveBeenCalled()
  })

  it('fractional add/sub work', () => {
    const n = num(0)
    n.add(0.5)
    n.add(0.25)
    expect(n.get()).toBeCloseTo(0.75)
  })
})

describe('num — clamp()', () => {
  it('clamps a value above max down to max', () => {
    const n = num(100)
    n.clamp(0, 10)
    expect(n.get()).toBe(10)
  })

  it('clamps a value below min up to min', () => {
    const n = num(-100)
    n.clamp(0, 10)
    expect(n.get()).toBe(0)
  })

  it('leaves a value in range unchanged (no notify)', () => {
    const n = num(5)
    const cb = vi.fn()
    n.subscribe(cb)
    cb.mockClear()

    n.clamp(0, 10)
    expect(n.get()).toBe(5)
    expect(cb).not.toHaveBeenCalled()
  })

  it('exactly at min stays at min', () => {
    const n = num(0)
    n.clamp(0, 10)
    expect(n.get()).toBe(0)
  })

  it('exactly at max stays at max', () => {
    const n = num(10)
    n.clamp(0, 10)
    expect(n.get()).toBe(10)
  })

  it('clamp notifies when it changes the value', () => {
    const n = num(50)
    const cb = vi.fn()
    n.subscribe(cb)
    cb.mockClear()

    n.clamp(0, 10)
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(10)
  })

  it('negative range works', () => {
    const n = num(0)
    n.clamp(-10, -1)
    expect(n.get()).toBe(-1)
  })
})

describe('num — subscribe()', () => {
  it('fires immediately with the current value on subscribe', () => {
    const n = num(42)
    const cb = vi.fn()
    n.subscribe(cb)
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(42)
  })

  it('notifies on add() (default by = 1)', () => {
    const n = num()
    const cb = vi.fn()
    n.subscribe(cb)
    cb.mockClear()

    n.add()
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(1)
  })

  it('notifies on add(5)', () => {
    const n = num()
    const cb = vi.fn()
    n.subscribe(cb)
    cb.mockClear()

    n.add(5)
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(5)
  })

  it('notifies on sub() (default by = 1)', () => {
    const n = num(10)
    const cb = vi.fn()
    n.subscribe(cb)
    cb.mockClear()

    n.sub()
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(9)
  })

  it('unsubscribe stops notifications', () => {
    const n = num()
    const cb = vi.fn()
    const unsub = n.subscribe(cb)
    cb.mockClear()

    unsub()
    n.add()
    expect(cb).not.toHaveBeenCalled()
  })
})

describe('num — chained operations', () => {
  it('add() + add(5) + clamp in sequence', () => {
    const n = num(0)
    n.add()          // 1
    n.add(5)         // 6
    n.clamp(0, 4)    // 4
    expect(n.get()).toBe(4)
  })

  it('add then sub cancels out', () => {
    const n = num(0)
    n.add(100)
    n.sub(100)
    expect(n.get()).toBe(0)
  })

  it('add() then sub() (both default) cancels out', () => {
    const n = num(0)
    n.add()
    n.sub()
    expect(n.get()).toBe(0)
  })
})

describe('num — untrack()', () => {
  it('returns the current value without tracking', () => {
    const n = num(7)
    expect(n.untrack()).toBe(7)
    n.add()
    expect(n.untrack()).toBe(8)
  })
})

describe('num — type compat', () => {
  it('is assignable to Signal<number>', () => {
    const n: NumSignal = num()
    const asSignal = n as { get(): number; set(v: number): void }
    expect(asSignal.get()).toBe(0)
  })

  it('add() with no argument is valid (optional by)', () => {
    const n = num(5)
    n.add()
    expect(n.get()).toBe(6)
  })

  it('sub() with no argument is valid (optional by)', () => {
    const n = num(5)
    n.sub()
    expect(n.get()).toBe(4)
  })
})

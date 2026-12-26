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

describe('num — inc() / dec()', () => {
  it('inc increments by 1', () => {
    const n = num(5)
    n.inc()
    expect(n.get()).toBe(6)
  })

  it('dec decrements by 1', () => {
    const n = num(5)
    n.dec()
    expect(n.get()).toBe(4)
  })

  it('inc on 0 → 1', () => {
    const n = num()
    n.inc()
    expect(n.get()).toBe(1)
  })

  it('dec on 0 → -1', () => {
    const n = num()
    n.dec()
    expect(n.get()).toBe(-1)
  })

  it('multiple inc calls accumulate', () => {
    const n = num()
    n.inc(); n.inc(); n.inc()
    expect(n.get()).toBe(3)
  })

  it('inc then dec returns to original', () => {
    const n = num(10)
    n.inc()
    n.dec()
    expect(n.get()).toBe(10)
  })
})

describe('num — add() / sub()', () => {
  it('add adds the argument', () => {
    const n = num(10)
    n.add(5)
    expect(n.get()).toBe(15)
  })

  it('add with negative number subtracts', () => {
    const n = num(10)
    n.add(-3)
    expect(n.get()).toBe(7)
  })

  it('add 0 is a no-op for subscribers', () => {
    const n = num(10)
    const cb = vi.fn()
    n.subscribe(cb)
    cb.mockClear()

    n.add(0)
    expect(cb).not.toHaveBeenCalled()
  })

  it('sub subtracts the argument', () => {
    const n = num(10)
    n.sub(4)
    expect(n.get()).toBe(6)
  })

  it('sub with negative number adds', () => {
    const n = num(10)
    n.sub(-3)
    expect(n.get()).toBe(13)
  })

  it('sub 0 is a no-op for subscribers', () => {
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

  it('notifies on inc', () => {
    const n = num()
    const cb = vi.fn()
    n.subscribe(cb)
    cb.mockClear()

    n.inc()
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(1)
  })

  it('unsubscribe stops notifications', () => {
    const n = num()
    const cb = vi.fn()
    const unsub = n.subscribe(cb)
    cb.mockClear()

    unsub()
    n.inc()
    expect(cb).not.toHaveBeenCalled()
  })
})

describe('num — chained operations', () => {
  it('inc + add + clamp in sequence', () => {
    const n = num(0)
    n.inc()          // 1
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
})

describe('num — untrack()', () => {
  it('returns the current value without tracking', () => {
    const n = num(7)
    expect(n.untrack()).toBe(7)
    n.inc()
    expect(n.untrack()).toBe(8)
  })
})

describe('num — type compat', () => {
  it('is assignable to Signal<number>', () => {
    const n: NumSignal = num()
    const asSignal = n as { get(): number; set(v: number): void }
    expect(asSignal.get()).toBe(0)
  })
})

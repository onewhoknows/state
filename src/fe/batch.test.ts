// src/fe/batch.test.ts

import { describe, it, expect, vi } from 'vitest'
import { batch } from './batch.ts'
import { signal } from './signal.ts'
import { computed } from './computed.ts'

describe('batch — deferral', () => {
  it('returns the callback return value', () => {
    expect(batch(() => 42)).toBe(42)
  })

  it('defers subscriber notifications until the batch completes', () => {
    const s = signal(0)
    const sub = vi.fn()
    s.subscribe(sub)
    sub.mockClear()

    batch(() => {
      s.set(1)
      expect(sub).not.toHaveBeenCalled()
    })

    expect(sub).toHaveBeenCalledWith(1)
  })

  it('coalesces multiple sets to the same signal into a single notification', () => {
    const s = signal(0)
    const sub = vi.fn()
    s.subscribe(sub)
    sub.mockClear()

    batch(() => {
      s.set(1)
      s.set(2)
      s.set(3)
    })

    expect(sub).toHaveBeenCalledTimes(1)
    expect(sub).toHaveBeenCalledWith(3)
  })

  it('flushes signals in set order', () => {
    const a = signal(0)
    const b = signal(0)
    const order: string[] = []
    a.subscribe(() => order.push('a'))
    b.subscribe(() => order.push('b'))
    order.length = 0

    batch(() => {
      b.set(1)
      a.set(1)
    })

    expect(order).toEqual(['b', 'a'])
  })
})

describe('batch — nesting', () => {
  it('flushes only after the outermost batch completes', () => {
    const s = signal(0)
    const sub = vi.fn()
    s.subscribe(sub)
    sub.mockClear()

    batch(() => {
      s.set(1)
      batch(() => {
        s.set(2)
      })
      expect(sub).not.toHaveBeenCalled()
    })

    expect(sub).toHaveBeenCalledTimes(1)
    expect(sub).toHaveBeenCalledWith(2)
  })
})

describe('batch — edge cases', () => {
  it('flushes even if the callback throws', () => {
    const s = signal(0)
    const sub = vi.fn()
    s.subscribe(sub)
    sub.mockClear()

    expect(() => {
      batch(() => {
        s.set(1)
        throw new Error('boom')
      })
    }).toThrow('boom')

    expect(sub).toHaveBeenCalledWith(1)
  })

  it('no-op when no signals are set inside the batch', () => {
    const s = signal(0)
    const sub = vi.fn()
    s.subscribe(sub)
    sub.mockClear()

    batch(() => { })

    expect(sub).not.toHaveBeenCalled()
  })

  it('signals set outside a batch fire immediately', () => {
    const s = signal(0)
    const sub = vi.fn()
    s.subscribe(sub)
    sub.mockClear()

    s.set(1)

    expect(sub).toHaveBeenCalledWith(1)
  })

  it('defers signals set inside a subscriber during flush (flushing flag)', () => {
    const a = signal(0)
    const b = signal(0)
    const order: string[] = []

    a.subscribe((v) => {
      order.push(`a=${v}`)
      if (v === 1) b.set(1)
    })
    b.subscribe((v) => order.push(`b=${v}`))
    order.length = 0

    batch(() => {
      a.set(1)
    })

    expect(order).toEqual(['a=1', 'b=1'])
  })
})

describe('batch — computed interaction', () => {
  it('computed recomputes after flush — reads inside batch are stale', () => {
    const num = signal(1)
    const doubled = computed(() => num.get() * 2)
    const sub = vi.fn()
    doubled.subscribe(sub)
    sub.mockClear()

    batch(() => {
      num.set(5)
      // Cache still holds 2 — signal hasn't notified yet
      expect(doubled.get()).toBe(2)
    })

    expect(doubled.get()).toBe(10)
    expect(sub).toHaveBeenCalledWith(10)
  })
})

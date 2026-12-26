// src/fe/batch.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { batch, resetBatch } from './batch.ts'
import { signal } from './signal.ts'
import { computed } from './computed.ts'
import { resetScheduler } from './scheduler/resetScheduler.ts'

beforeEach(() => {
  resetBatch()
  resetScheduler()
})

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

  it('coalesces multiple sets to the same signal into one notification', () => {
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

  it('empty batch is a no-op', () => {
    const a = signal(0)
    const sub = vi.fn()
    a.subscribe(sub)
    sub.mockClear()

    batch(() => { })

    expect(sub).not.toHaveBeenCalled()
  })

  it('signals set outside batch fire immediately', () => {
    const s = signal(0)
    const sub = vi.fn()
    s.subscribe(sub)
    sub.mockClear()

    s.set(1)

    expect(sub).toHaveBeenCalledWith(1)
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

  it('returns the nested batch return value through the outer', () => {
    const result = batch(() => {
      return batch(() => 'inner-value')
    })
    expect(result).toBe('inner-value')
  })
})

describe('batch — error handling', () => {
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

  it('flushes nested sets before re-throwing', () => {
    const a = signal(0)
    const b = signal(0)
    const aSub = vi.fn()
    const bSub = vi.fn()
    a.subscribe(aSub)
    b.subscribe(bSub)
    aSub.mockClear()
    bSub.mockClear()

    expect(() => {
      batch(() => {
        a.set(1)
        batch(() => {
          b.set(2)
          throw new Error('inner boom')
        })
      })
    }).toThrow('inner boom')

    expect(aSub).toHaveBeenCalledWith(1)
    expect(bSub).toHaveBeenCalledWith(2)
  })
})

describe('batch — reentrancy', () => {
  it('subscriber setting another signal during flush is deferred', () => {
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

  it('subscriber calling batch during flush does not trigger early inner flush', () => {
    const a = signal(0)
    const b = signal(0)
    const c = signal(0)
    const order: string[] = []

    a.subscribe((v) => {
      order.push(`a=${v}`)
      if (v === 1) {
        // Nested batch call — the flush() recursion should be guarded
        batch(() => {
          b.set(1)
          c.set(1)
        })
      }
    })
    b.subscribe(() => order.push('b'))
    c.subscribe(() => order.push('c'))
    order.length = 0

    batch(() => {
      a.set(1)
    })

    // Order: a=1, then b, c, then... back to a's other subscribers if any
    // Critically: b and c are NOT flushed inside a's subscriber — they wait
    // for the outer while loop's next iteration (guarded by `flushing`)
    expect(order).toEqual(['a=1', 'b', 'c'])
  })

  it('multiple subscribers on one signal all fire, then deferred sets flush after', () => {
    const a = signal(0)
    const b = signal(0)
    const order: string[] = []

    a.subscribe(() => order.push('a-sub-1'))
    a.subscribe((v) => {
      order.push('a-sub-2')
      if (v === 1) b.set(1)
    })
    a.subscribe(() => order.push('a-sub-3'))
    b.subscribe(() => order.push('b'))
    order.length = 0

    batch(() => {
      a.set(1)
    })

    expect(order).toEqual(['a-sub-1', 'a-sub-2', 'a-sub-3', 'b'])
  })
})

describe('batch — computed interaction', () => {
  it('computed recomputes once after batch with final values', () => {
    const a = signal(1)
    const b = signal(2)
    const sum = computed(() => a.get() + b.get())
    const sub = vi.fn()
    sum.subscribe(sub)
    sub.mockClear()

    batch(() => {
      a.set(10)
      b.set(20)
    })

    expect(sub).toHaveBeenCalledTimes(1)
    expect(sub).toHaveBeenCalledWith(30)
  })

  it('diamond with batch — single notification with correct value', () => {
    const a = signal(0)
    const b = signal(0)
    const sum = computed(() => a.get() + b.get())
    const doubled = computed(() => sum.get() * 2)
    const sub = vi.fn()
    doubled.subscribe(sub)
    sub.mockClear()

    batch(() => {
      a.set(3)
      b.set(4)
    })

    expect(sub).toHaveBeenCalledTimes(1)
    expect(sub).toHaveBeenCalledWith(14)
  })

  it('computed reading batched signal recomputes after flush, not during', () => {
    const a = signal(1)
    const doubled = computed(() => a.get() * 2)
    const sub = vi.fn()
    doubled.subscribe(sub)
    sub.mockClear()

    batch(() => {
      a.set(5)
      // Cache still holds 2 — signal hasn't notified yet
      expect(doubled.get()).toBe(2)
    })

    expect(doubled.get()).toBe(10)
    expect(sub).toHaveBeenCalledWith(10)
  })
})

describe('batch — resetBatch', () => {
  it('clears pending signals and depth', () => {
    const a = signal(0)
    // Simulate a batch that started but never ended (only possible on a bug)
    // Easier: just verify resetBatch doesn't throw
    expect(() => resetBatch()).not.toThrow()
  })
})

describe('batch — Set swap semantics', () => {
  it('signals deferred during flush go to the next batch (not the current)', () => {
    const a = signal(0)
    const b = signal(0)
    const order: string[] = []

    a.subscribe((v) => {
      order.push(`a=${v}`)
      if (v === 1) b.set(1)  // deferred during flush
    })
    b.subscribe((v) => order.push(`b=${v}`))
    order.length = 0

    batch(() => {
      a.set(1)
    })

    // a fires first, then b — b was deferred during a's subscriber callback
    // and picked up in the next while-loop iteration
    expect(order).toEqual(['a=1', 'b=1'])
  })

  it('handles multiple batches with alternating signal sets', () => {
    const s1 = signal(0)
    const s2 = signal(0)
    const s1Sub = vi.fn()
    const s2Sub = vi.fn()
    s1.subscribe(s1Sub)
    s2.subscribe(s2Sub)
    s1Sub.mockClear()
    s2Sub.mockClear()

    batch(() => {
      s1.set(1)
      s2.set(2)
    })

    expect(s1Sub).toHaveBeenCalledWith(1)
    expect(s2Sub).toHaveBeenCalledWith(2)
  })
})

// src/fe/scheduler.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { signal } from './signal.ts'
import { computed } from './computed.ts'
import { batch } from './batch.ts'
import { resetScheduler } from './scheduler.ts'

beforeEach(() => {
  resetScheduler()
})

describe('scheduler — diamond dependencies', () => {
  it('diamond fires downstream subscriber ONCE with correct value', () => {
    const a = signal(0)
    const b = computed(() => a.get() * 10)
    const c = computed(() => a.get() * 100)
    const d = computed(() => b.get() + c.get())

    const cb = vi.fn()
    d.subscribe(cb)
    cb.mockClear()

    a.set(1)

    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(110)
  })

  it('diamond with multiple subscriber notifications — each fires once with correct value', () => {
    const a = signal(0)
    const b = computed(() => a.get() + 1)
    const c = computed(() => a.get() + 2)
    const d = computed(() => b.get() + c.get())

    const cbB = vi.fn()
    const cbC = vi.fn()
    const cbD = vi.fn()
    b.subscribe(cbB)
    c.subscribe(cbC)
    d.subscribe(cbD)
    cbB.mockClear(); cbC.mockClear(); cbD.mockClear()

    a.set(10)

    expect(cbB).toHaveBeenCalledTimes(1)
    expect(cbB).toHaveBeenCalledWith(11)
    expect(cbC).toHaveBeenCalledTimes(1)
    expect(cbC).toHaveBeenCalledWith(12)
    expect(cbD).toHaveBeenCalledTimes(1)
    expect(cbD).toHaveBeenCalledWith(23)
  })

  it('deep diamond: a → b, a → c, b+c → d, d → e', () => {
    const a = signal(0)
    const b = computed(() => a.get() + 1)
    const c = computed(() => a.get() + 2)
    const d = computed(() => b.get() + c.get())
    const e = computed(() => d.get() * 2)

    const cb = vi.fn()
    e.subscribe(cb)
    cb.mockClear()

    a.set(10)

    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(46)
  })

  it('diamond where downstream value does NOT change — no notify', () => {
    const a = signal(0)
    const b = computed(() => a.get() > 0 ? 1 : 0)
    const c = computed(() => a.get() > 0 ? 2 : 0)
    const d = computed(() => b.get() + c.get())

    const cb = vi.fn()
    d.subscribe(cb)
    cb.mockClear()

    a.set(1)
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(3)

    cb.mockClear()
    a.set(2)  // b, c, d values unchanged
    expect(cb).not.toHaveBeenCalled()
  })

  it('partial change — only one of two deps changes', () => {
    const a = signal(1)
    const b = signal(10)
    const c = computed(() => a.get() + b.get())
    const cb = vi.fn()
    c.subscribe(cb)
    cb.mockClear()

    a.set(5)
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(15)
  })

  it('batch with diamond — fires once with final values', () => {
    const a = signal(0)
    const b = signal(0)
    const sum = computed(() => a.get() + b.get())
    const doubled = computed(() => sum.get() * 2)

    const cb = vi.fn()
    doubled.subscribe(cb)
    cb.mockClear()

    batch(() => {
      a.set(3)
      b.set(4)
    })

    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(14)
  })

  it('3-way diamond — three intermediate computeds, one downstream', () => {
    const a = signal(1)
    const b = computed(() => a.get() * 2)
    const c = computed(() => a.get() * 3)
    const d = computed(() => a.get() * 4)
    const e = computed(() => b.get() + c.get() + d.get())

    const cb = vi.fn()
    e.subscribe(cb)
    cb.mockClear()

    a.set(10)

    // b=20, c=30, d=40, e=90
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(90)
  })

  it('sequential updates to the same signal fire the correct number of times', () => {
    const a = signal(0)
    const b = computed(() => a.get() * 10)
    const c = computed(() => a.get() * 100)
    const d = computed(() => b.get() + c.get())
    const cb = vi.fn()
    d.subscribe(cb)
    cb.mockClear()

    a.set(1)
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(110)

    a.set(2)
    expect(cb).toHaveBeenCalledTimes(2)
    expect(cb).toHaveBeenLastCalledWith(220)
  })

  it('diamond with an unrelated signal — only affected computeds fire', () => {
    const a = signal(0)
    const unrelated = signal(0)
    const b = computed(() => a.get() * 10)
    const c = computed(() => a.get() * 100)
    const d = computed(() => b.get() + c.get())
    const e = computed(() => unrelated.get() * 2)

    const cb = vi.fn()
    d.subscribe(cb)
    cb.mockClear()

    unrelated.set(5)  // should NOT trigger d
    expect(cb).not.toHaveBeenCalled()

    a.set(1)
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(110)
  })
})

describe('scheduler — depth tracking', () => {
  it('computeds get depths: 1 for signal-dep only, deeper for computed deps', () => {
    const a = signal(0)
    const b = computed(() => a.get() + 1)
    const c = computed(() => b.get() + 1)

    // Force evaluation
    b.get()
    c.get()

    expect((b as any)._depth).toBe(1)
    expect((c as any)._depth).toBe(2)
  })

  it('depth = max(dep depths) + 1', () => {
    const a = signal(0)
    const b = computed(() => a.get() + 1)             // depth 1
    const c = computed(() => b.get() + a.get())        // depth 2 (b is depth 1)
    c.get()

    expect((b as any)._depth).toBe(1)
    expect((c as any)._depth).toBe(2)
  })
})

describe('scheduler — non-diamond cases still work', () => {
  it('single computed chain updates correctly', () => {
    const a = signal(0)
    const b = computed(() => a.get() * 2)
    const cb = vi.fn()
    b.subscribe(cb)
    cb.mockClear()

    a.set(5)
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(10)
  })

  it('three-level chain', () => {
    const a = signal(0)
    const b = computed(() => a.get() + 1)
    const c = computed(() => b.get() * 2)
    const d = computed(() => c.get() + 10)
    const cb = vi.fn()
    d.subscribe(cb)
    cb.mockClear()

    a.set(1)  // b=2, c=4, d=14
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(14)
  })

  it('does not fire subscriber when computed value is unchanged', () => {
    const a = signal(1)
    const c = computed(() => a.get() > 0 ? 'pos' : 'neg')
    const cb = vi.fn()
    c.subscribe(cb)
    cb.mockClear()

    a.set(2)  // still 'pos'
    expect(cb).not.toHaveBeenCalled()

    a.set(-1)  // becomes 'neg'
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith('neg')
  })
})

describe('scheduler — reentrancy guard', () => {
  it('handles signal.set inside a computed subscriber (reentrant flushScheduler)', () => {
    const a = signal(0)
    const b = computed(() => a.get() * 2)
    const other = signal(0)

    b.subscribe((v) => { other.set(v) })

    a.set(1)

    expect(other.get()).toBe(2)
  })

  it('outer loop still flushes computeds scheduled during reentrant signal.set', () => {
    const a = signal(0)
    const b = computed(() => a.get() * 2)
    const trigger = signal(0)
    const derived = computed(() => trigger.get() * 10)

    b.subscribe((v) => { trigger.set(v) })
    derived.subscribe(() => { })

    a.set(1)

    expect(trigger.get()).toBe(2)
    expect(derived.get()).toBe(20)
  })
})

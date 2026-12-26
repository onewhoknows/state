// src/fe/computed.test.ts

import { signal } from './signal.ts'
import { computed } from './computed.ts'
import { describe, it, expect, vi } from 'vitest'
import { getSubscribers } from './subscribers/getSubscribers.ts'

describe('computed — basics', () => {
  it('returns an object with __kind "computed"', () => {
    const c = computed(() => 1)
    expect(c.__kind).toBe('computed')
  })

  it('evaluates the closure on first get()', () => {
    const fn = vi.fn(() => 42)
    const c = computed(fn)
    expect(fn).not.toHaveBeenCalled()
    expect(c.get()).toBe(42)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('caches — subsequent get() does not re-run the closure', () => {
    const fn = vi.fn(() => 42)
    const c = computed(fn)
    c.get()
    c.get()
    c.get()
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('recomputes when a dependency changes', () => {
    const a = signal(2)
    const c = computed(() => a.get() * 10)
    expect(c.get()).toBe(20)

    a.set(3)
    expect(c.get()).toBe(30)
  })

  it('handles multiple dependencies', () => {
    const a = signal(1)
    const b = signal(2)
    const c = computed(() => a.get() + b.get())
    expect(c.get()).toBe(3)

    a.set(10)
    expect(c.get()).toBe(12)

    b.set(20)
    expect(c.get()).toBe(30)
  })

  it('a computed can depend on another computed', () => {
    const n = signal(2)
    const double = computed(() => n.get() * 2)
    const quad = computed(() => double.get() * 2)
    expect(quad.get()).toBe(8)

    n.set(5)
    expect(quad.get()).toBe(20)
  })
})

describe('computed — subscribe()', () => {
  it('calls subscriber immediately with current value', () => {
    const a = signal(1)
    const c = computed(() => a.get() + 1)
    const fn = vi.fn()
    c.subscribe(fn)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith(2)
  })

  it('notifies subscriber when computed value changes', () => {
    const a = signal(1)
    const c = computed(() => a.get() + 1)
    const fn = vi.fn()
    c.subscribe(fn)
    fn.mockClear()

    a.set(5)
    expect(fn).toHaveBeenCalledWith(6)
  })

  it('does NOT notify when the recomputed value equals the previous value', () => {
    const a = signal(1)
    const c = computed(() => a.get() > 0 ? 'positive' : 'non-positive')
    const fn = vi.fn()
    c.subscribe(fn)
    fn.mockClear()

    // signal changes, but computed stays 'positive' → no notification
    a.set(2)
    expect(fn).not.toHaveBeenCalled()

    // signal changes, computed flips → notification
    a.set(-1)
    expect(fn).toHaveBeenCalledWith('non-positive')
  })

  it('returns an unsubscribe function', () => {
    const a = signal(1)
    const c = computed(() => a.get())
    const fn = vi.fn()
    const unsub = c.subscribe(fn)
    fn.mockClear()

    unsub()
    a.set(2)
    expect(fn).not.toHaveBeenCalled()
  })

  it('subscribe-before-get works (evaluates on subscribe)', () => {
    const a = signal(10)
    const c = computed(() => a.get() * 2)
    const fn = vi.fn()
    // Never called c.get() first — subscribe must still work
    c.subscribe(fn)
    expect(fn).toHaveBeenCalledWith(20)

    fn.mockClear()
    a.set(20)
    expect(fn).toHaveBeenCalledWith(40)
  })

  it('handles multiple subscribers to the same computed', () => {
    const a = signal(0)
    const c = computed(() => a.get())
    const f1 = vi.fn()
    const f2 = vi.fn()
    c.subscribe(f1)
    c.subscribe(f2)
    f1.mockClear(); f2.mockClear()

    a.set(1)
    expect(f1).toHaveBeenCalledWith(1)
    expect(f2).toHaveBeenCalledWith(1)
  })

  it('a subscriber that unsubscribes itself during notification does not block others', () => {
    const a = signal(0)
    const c = computed(() => a.get())
    const b = vi.fn()
    let unsubA: (() => void) | undefined
    unsubA = c.subscribe(() => { unsubA?.() })
    c.subscribe(b)
    b.mockClear()

    a.set(1)
    expect(b).toHaveBeenCalledTimes(1)
  })

  it('untrack() reads the current value without registering a dependency', () => {
    const a = signal(1)
    const b = computed(() => a.get() * 2)
    const outer = computed(() => {
      const untracked = b.untrack()
      return untracked + 1
    })

    expect(outer.get()).toBe(3)

    // b's underlying value changes — outer should NOT recompute
    a.set(5)
    expect(outer.get()).toBe(3)  // cached — no dependency on b registered

    // if outer reads a directly, it would update
    // but outer only read b via untrack() → stale value
    expect(outer.untrack()).toBe(3)
  })
})

describe('computed — edge cases', () => {
  it('handles a computed with no dependencies (evaluated once)', () => {
    const fn = vi.fn(() => 42)
    const c = computed(fn)
    expect(c.get()).toBe(42)
    expect(c.get()).toBe(42)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('handles NaN values (Object.is comparison)', () => {
    const a = signal(0)
    const c = computed(() => a.get() === 0 ? NaN : a.get())
    const fn = vi.fn()
    c.subscribe(fn)
    fn.mockClear()

    // 0 → NaN (NaN === NaN via Object.is → no notify)
    a.set(1)  // NaN → 1 (different, notify)
    expect(fn).toHaveBeenCalledWith(1)
  })
})

describe('computed — ref-counting dispose', () => {
  it('unsubscribes from deps when the last external subscriber is removed', () => {
    const dep = signal(0)
    const c = computed(() => dep.get() * 2)
    const unsub = c.subscribe(() => { })

    expect(getSubscribers(dep).size).toBe(1)

    unsub()

    expect(getSubscribers(dep).size).toBe(0)
  })

  it('does not dispose while other subscribers remain', () => {
    const dep = signal(0)
    const c = computed(() => dep.get() * 2)
    const unsub1 = c.subscribe(() => { })
    c.subscribe(() => { })

    unsub1()

    expect(getSubscribers(dep).size).toBe(1)
  })

  it('re-subscribes to deps when a new subscriber is added after dispose', () => {
    const dep = signal(0)
    const c = computed(() => dep.get() * 2)
    const unsub1 = c.subscribe(() => { })
    unsub1()

    expect(getSubscribers(dep).size).toBe(0)

    c.subscribe(() => { })

    expect(getSubscribers(dep).size).toBe(1)
  })

  it('disposes cascading deps up the chain', () => {
    const s = signal(0)
    const a = computed(() => s.get() * 2)
    const b = computed(() => a.get() + 1)
    const unsub = b.subscribe(() => { })

    expect(getSubscribers(s).size).toBe(1)
    expect(getSubscribers(a).size).toBe(1)

    unsub()

    expect(getSubscribers(s).size).toBe(0)
    expect(getSubscribers(a).size).toBe(0)
  })

  it('cascading dispose skips deps that still have other subscribers', () => {
    const s = signal(0)
    const a = computed(() => s.get() * 2)
    const b = computed(() => a.get() + 1)
    const unsubB = b.subscribe(() => { })
    // a has another subscriber — should survive b's dispose
    a.subscribe(() => { })

    unsubB()

    expect(getSubscribers(s).size).toBe(1) // a is still subscribed to s
    expect(getSubscribers(a).size).toBe(1) // the other subscriber to a remains
  })
})

describe('computed — WeakRef self-unsubscribe', () => {
  it('self-unsubscribes from dep when the computed is GC\'d', () => {
    const dep = signal(0)
    const c = computed(() => dep.get() * 2)
    c.get()

    expect(getSubscribers(dep).size).toBe(1)

    const spy = vi.spyOn(WeakRef.prototype, 'deref').mockImplementation(() => undefined)
    try {
      dep.set(1)
    } finally {
      spy.mockRestore()
    }

    expect(getSubscribers(dep).size).toBe(0)
  })

  it('skips _depth update when cRef.deref returns undefined (defensive)', () => {
    const s = signal(0)
    const c = computed(() => s.get())
    const unsub1 = c.subscribe(() => { })
    unsub1()  // dispose — deps.length = 0, cached = false

    // Mock deref to return undefined during the next recompute
    const spy = vi.spyOn(WeakRef.prototype, 'deref').mockImplementationOnce(() => undefined)
    try {
      c.subscribe(() => { })  // re-subscribe → recompute → deref undefined → if (derefed) FALSE
    } finally {
      spy.mockRestore()
    }

    expect(getSubscribers(s).size).toBe(1)
  })
})

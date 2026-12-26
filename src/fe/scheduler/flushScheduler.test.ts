// src/fe/scheduler/flushScheduler.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { signal } from '../signal.ts'
import { computed } from '../computed.ts'
import { batch } from '../batch.ts'
import { resetScheduler } from './resetScheduler.ts'
import type { Signal, Computed } from '../../types.ts'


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

// ─────────────────────────────────────────────────────────────────────
// Phase 4 — bucket sort contract
//
// These tests pin down the observable contract of the bucket-sort
// scheduler:
//   1. Every computed in a flush recomputes exactly once
//   2. Bucket iteration is depth-ascending (shallow fires before deep)
//   3. Same-depth computeds preserve their insertion order
//   4. Deep chains propagate one level per while-iteration
//
// What bucket sort changes vs. Array.sort is purely complexity
// (O(n + maxDepth) vs O(n log n)) — the contracts above are unchanged.
// These tests verify the contracts hold across a wider range of graph
// shapes than the diamond/chain tests above.
// ─────────────────────────────────────────────────────────────────────

describe('scheduler — bucket sort', () => {
  it('deep chain (10 levels) — recomputes fire in depth-ascending order', () => {
    const s = signal(0)
    const runs: number[] = []
    let prev: Signal<number> | Computed<number> = s

    // Build c1 → c2 → ... → c10 where ci = c(i-1) + 1, c0 = s.
    // All three `const`s are explicitly typed — without annotations the
    // compiler can't resolve the `prev ↔ c ↔ p` inference cycle.
    for (let i = 1; i <= 10; i++) {
      const p: Signal<number> | Computed<number> = prev
      const idx: number = i
      const c: Computed<number> = computed(() => {
        runs.push(idx)
        return p.get() + 1
      })
      prev = c
    }

    // Initial cascade: c10.get() → c9.get() → ... → c1.get() → s.get().
    // Runs push in DESCENDING order during the cascade because the
    // push happens before the recursive dep read.
    expect(prev.get()).toBe(10)
    expect(runs).toEqual([10, 9, 8, 7, 6, 5, 4, 3, 2, 1])

    // Reset observation window
    runs.length = 0

    // Propagation: s.set → c1 scheduled → bucket[1] recomputes c1 and
    // notifies c2 → c2 scheduled → bucket[2] recomputes c2 → ...
    // One computed per while-iteration, depth-ascending.
    s.set(1)

    expect(prev.get()).toBe(11)
    expect(runs).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  })

  it('diamond — notification order is depth-ascending, same-depth preserves insertion order', () => {
    const a = signal(1)
    const b = computed(() => a.get() + 1)         // depth 1
    const c = computed(() => a.get() + 2)         // depth 1
    const d = computed(() => b.get() + c.get())   // depth 2

    // Initial eval so depths are set and caches are warm
    expect(d.get()).toBe(5)   // b=2, c=3, d=5

    const events: string[] = []
    b.subscribe((v) => events.push(`b:${v}`))
    c.subscribe((v) => events.push(`c:${v}`))
    d.subscribe((v) => events.push(`d:${v}`))
    events.length = 0   // clear the initial subscribe fires

    a.set(2)
    // b=3, c=4, d=7

    // Bucket 1 [b, c]: b notifies, then c notifies (insertion order)
    // Bucket 2 [d]:   d notifies (after both depth-1 computeds)
    expect(events).toEqual(['b:3', 'c:4', 'd:7'])
  })

  it('mixed depths — notifications fire in depth-ascending order', () => {
    const s = signal(1)
    const a = computed(() => s.get() + 1)          // depth 1
    const b = computed(() => a.get() + 1)          // depth 2
    const c = computed(() => a.get() * 2)          // depth 2
    const d = computed(() => b.get() + c.get())    // depth 3
    const e = computed(() => s.get() * 10)         // depth 1

    // Initial eval — depth 3 reads all the way down
    expect(d.get()).toBe(7)    // a=2, b=3, c=4, d=7
    expect(e.get()).toBe(10)

    // Subscribe only to the "leaf" computeds at depth 1 (e) and depth 3 (d).
    // The intermediate computeds have no subscribers — their notifications
    // are silent no-ops, but the recomputes still happen (needed for d).
    const events: string[] = []
    d.subscribe((v) => events.push(`d:${v}`))
    e.subscribe((v) => events.push(`e:${v}`))
    events.length = 0

    s.set(2)
    // a=3, b=4, c=6, d=10, e=20

    // Bucket 1 [a, e]: a recomputes (silent), e notifies → 'e:20'
    // Bucket 2 [b, c]: recompute (both silent)
    // Bucket 3 [d]:     d notifies → 'd:10'
    expect(events).toEqual(['e:20', 'd:10'])
  })

  it('same-depth computeds in one batch — insertion order preserved', () => {
    const s = signal(0)
    // Three computeds at depth 1 — all subscribe to s in creation order
    const x = computed(() => s.get() + 1)
    const y = computed(() => s.get() + 2)
    const z = computed(() => s.get() + 3)

    // Initial eval to set depths
    expect(x.get() + y.get() + z.get()).toBe(6)

    const events: string[] = []
    x.subscribe((v) => events.push(`x:${v}`))
    y.subscribe((v) => events.push(`y:${v}`))
    z.subscribe((v) => events.push(`z:${v}`))
    events.length = 0

    s.set(10)
    // x=11, y=12, z=13

    // All three land in bucket[1] in the order they were added to
    // pendingComputeds (= s's subscriber order = x, y, z).
    expect(events).toEqual(['x:11', 'y:12', 'z:13'])
  })

  it('wide graph — 20 sibling computeds all recompute once per set', () => {
    const s = signal(0)
    const children = Array.from({ length: 20 }, (_, i) =>
      computed(() => s.get() * (i + 1)),
    )

    // Force initial eval
    for (const c of children) c.get()

    const calls = children.map(() => vi.fn())
    children.forEach((c, i) => c.subscribe(calls[i]!))
    calls.forEach((fn) => fn.mockClear())

    s.set(1)

    // Bucket[1] holds all 20 siblings — each recomputes once and notifies once
    for (const fn of calls) {
      expect(fn).toHaveBeenCalledTimes(1)
    }
    expect(calls[0]).toHaveBeenCalledWith(1)
    expect(calls[19]).toHaveBeenCalledWith(20)
  })

  it('all recomputes complete before any notification fires', () => {
    const s = signal(0)
    const shallow = computed(() => s.get() + 1)     // depth 1
    const deep = computed(() => shallow.get() * 10) // depth 2

    expect(deep.get()).toBe(10)

    let observedDeep: number | null = null
    shallow.subscribe(() => {
      observedDeep = deep.get()  // read downstream from within a shallow subscriber
    })
    observedDeep = null

    s.set(1)
    // shallow=2, deep=20. If all recomputes complete first → observedDeep = 20.
    // Per-bucket impl → shallow notifies before deep recomputes → 10 (stale).
    expect(observedDeep).toBe(20)
  })
})

// @vitest-environment jsdom

// src/fe/signal.test.ts

import { signal } from './signal.ts'
import { computed } from './computed.ts'
import { describe, it, expect, vi } from 'vitest'

describe('signal — construction', () => {
  it('returns an object with __kind "signal"', () => {
    const s = signal(0)
    expect(s.__kind).toBe('signal')
  })

  it('preserves the initial value through get()', () => {
    expect(signal(42).get()).toBe(42)
    expect(signal('hi').get()).toBe('hi')
    expect(signal(true).get()).toBe(true)
    expect(signal<number | null>(null).get()).toBeNull()
  })
})

describe('signal — set()', () => {
  it('assigns a plain value', () => {
    const s = signal(0)
    s.set(5)
    expect(s.get()).toBe(5)
  })

  it('calls an updater function with the current value', () => {
    const s = signal(10)
    s.update(({ value }) => value + 5)
    expect(s.get()).toBe(15)
  })

  it('updater chaining produces expected accumulations', () => {
    const s = signal(0)
    s.update(({ value }) => value + 1)
    s.update(({ value }) => value + 1)
    s.update(({ value }) => value + 1)
    expect(s.get()).toBe(3)
  })

  it('does NOT notify subscribers when the new value equals the old (Object.is)', () => {
    const s = signal(5)
    const fn = vi.fn()
    s.subscribe(fn)
    fn.mockClear()

    s.set(5)
    expect(fn).not.toHaveBeenCalled()

    s.update(({ value }) => value)
    expect(fn).not.toHaveBeenCalled()
  })

  it('treats NaN as equal to NaN (Object.is semantics)', () => {
    const s = signal<number>(NaN)
    const fn = vi.fn()
    s.subscribe(fn)
    fn.mockClear()

    s.set(NaN)
    expect(fn).not.toHaveBeenCalled()
  })

  it('notifies subscribers when the value actually changes', () => {
    const s = signal(0)
    const fn = vi.fn()
    s.subscribe(fn)
    fn.mockClear()

    s.set(1)
    expect(fn).toHaveBeenCalledWith(1)
  })

  it('update() passes oldValue and DomContext to the updater', () => {
    const s = signal(0)
    let receivedCtx: any
    s.update((ctx) => { receivedCtx = ctx; return ctx.value + 1 })
    expect(receivedCtx.value).toBe(0)
    expect(receivedCtx.doc).toBe(document)
    expect(s.get()).toBe(1)
  })

  it('set() with a function sets the function as value (no more updater confusion)', () => {
    const s = signal<() => number>(() => 1)
    const newFn = () => 2
    s.set(newFn)
    expect(s.get()).toBe(newFn)
  })

  it('set() with non-function value sets it directly', () => {
    const s = signal(0)
    s.set(5)
    expect(s.get()).toBe(5)
  })
})

describe('signal — subscribe()', () => {
  it('calls the subscriber immediately with the current value (initial render)', () => {
    const s = signal('hello')
    const fn = vi.fn()
    s.subscribe(fn)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith('hello')
  })

  it('calls the subscriber on every subsequent set', () => {
    const s = signal(0)
    const fn = vi.fn()
    s.subscribe(fn)
    fn.mockClear()

    s.set(1)
    s.set(2)
    s.set(3)
    expect(fn.mock.calls).toEqual([[1], [2], [3]])
  })

  it('returns an unsubscribe function that stops further calls', () => {
    const s = signal(0)
    const fn = vi.fn()
    const unsub = s.subscribe(fn)
    fn.mockClear()

    s.set(1)
    expect(fn).toHaveBeenCalledTimes(1)

    unsub()
    s.set(2)
    expect(fn).toHaveBeenCalledTimes(1)  // no new call
  })

  it('notifies multiple subscribers', () => {
    const s = signal(0)
    const a = vi.fn()
    const b = vi.fn()
    const c = vi.fn()
    s.subscribe(a)
    s.subscribe(b)
    s.subscribe(c)
    a.mockClear(); b.mockClear(); c.mockClear()

    s.set(1)
    expect(a).toHaveBeenCalledWith(1)
    expect(b).toHaveBeenCalledWith(1)
    expect(c).toHaveBeenCalledWith(1)
  })

  it('is safe when a subscriber unsubscribes itself during notification (snapshot iteration)', () => {
    const s = signal(0)
    const b = vi.fn()
    let unsubA: (() => void) | undefined
    const a = vi.fn(() => { unsubA?.() })
    unsubA = s.subscribe(a)   // immediate call → unsubA is undefined → no-op; then unsubA assigned
    s.subscribe(b)            // immediate call → fine
    a.mockClear()
    b.mockClear()

    s.set(1)                  // snapshot taken → a runs (unsubscribes itself), b still runs
    expect(a).toHaveBeenCalledTimes(1)
    expect(b).toHaveBeenCalledTimes(1)
  })

  it('supports multiple subscribe/unsubscribe cycles', () => {
    const s = signal(0)
    const fn = vi.fn()

    const u1 = s.subscribe(fn)
    u1()
    const u2 = s.subscribe(fn)  // re-subscribe same fn
    fn.mockClear()

    s.set(1)
    expect(fn).toHaveBeenCalledTimes(1)
    u2()
  })

  it('untrack() reads the value without registering a dependency', () => {
    const s = signal(42)
    expect(s.untrack()).toBe(42)
  })

  it('untrack() inside a computed does not create a dependency', () => {
    const a = signal(1)
    const b = signal(100)
    const c = computed(() => a.get() + b.untrack())

    expect(c.get()).toBe(101)

    // b changes — c should NOT recompute (no dep registered)
    b.set(200)
    // a unchanged → cached value still 101
    expect(c.get()).toBe(101)

    // a changes — c recomputes and now reads new b
    a.set(2)
    expect(c.get()).toBe(202)
  })

  it('dedups the array when the same subscriber is added twice', () => {
    const s = signal(0)
    const fn = vi.fn()

    s.subscribe(fn)   // initial fire — fn(0)
    s.subscribe(fn)   // initial fire again — fn(0); NOT added to array a 2nd time
    expect(fn).toHaveBeenCalledTimes(2)  // both subscribe calls fire immediately

    fn.mockClear()
    s.set(1)
    // Only one array entry → fn notified exactly once per set
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith(1)
  })

  it('calling an unsubscribe function twice is a no-op', () => {
    const s = signal(0)
    const fn = vi.fn()
    const unsub = s.subscribe(fn)
    fn.mockClear()

    unsub()   // splice (line 114 true branch)
    unsub()   // fn no longer in array → indexOf -1 → no-op (line 114 false branch)

    s.set(1)
    expect(fn).not.toHaveBeenCalled()
  })
})

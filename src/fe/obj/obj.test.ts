// @vitest-environment jsdom

// src/fe/obj/obj.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { obj } from './obj.ts'
import { get } from './get.ts'
import { computed } from '../computed.ts'
import { resetTestState } from '../../testing/resetTestState.ts'
import type { ObjState, ObjDelta } from '../../types.ts'

beforeEach(() => { resetTestState() })

// ─── creation ─────────────────────────────────────────────────────────

describe('obj — creation', () => {
  it('returns a signal with __kind "object"', () => {
    const s = obj({ a: 1 })
    expect(s.__kind).toBe('object')
  })

  it('get() returns the initial object', () => {
    const s = obj({ a: 1, b: 2 })
    expect(s.get()).toEqual({ a: 1, b: 2 })
  })

  it('get() returns a stable live reference across calls', () => {
    const s = obj({ a: 1 })
    expect(s.get()).toBe(s.get())
  })

  it('clones the initial object — external mutation does not leak in', () => {
    const initial = { a: 1 }
    const s = obj(initial)
    initial.a = 99
    expect(s.get().a).toBe(1)
  })
})

// ─── get ──────────────────────────────────────────────────────────────

describe('get', () => {
  it('reflects mutations in real time (live reference)', () => {
    const s = obj({ a: 1, b: 2 })
    const ref = s.get() as { a: number; b: number }
    s.setProp('a', 99)
    expect(ref.a).toBe(99)
  })

  it('registers as a computed dependency (whole object)', () => {
    const s = obj({ a: 1, b: 2 })
    let runs = 0
    const c = computed(() => { runs++; return s.get().a })
    expect(c.get()).toBe(1)
    expect(runs).toBe(1)

    s.setProp('a', 2)
    expect(runs).toBe(2)
    expect(c.get()).toBe(2)

    // imprecise: any prop change re-triggers the computed since it tracks
    // the object as a whole (surgical path is prop(key).get())
    s.setProp('b', 99)
    expect(runs).toBe(3)
  })
})

// ─── setProp ──────────────────────────────────────────────────────────

describe('setProp', () => {
  it('writes the property and emits a prop delta', () => {
    const s = obj({ a: 1, b: 2 })
    const deltas: ObjDelta<{ a: number; b: number }>[] = []
    s.subscribeDelta((d) => deltas.push(d))

    s.setProp('a', 99)

    expect(s.get().a).toBe(99)
    expect(deltas).toEqual([{ kind: 'prop', key: 'a', value: 99 }])
  })

  it('no-ops on an Object.is-equal value (no delta, no notification)', () => {
    const s = obj({ a: 1, b: 2 })
    const deltas: ObjDelta<{ a: number; b: number }>[] = []
    s.subscribeDelta((d) => deltas.push(d))

    s.setProp('a', 1)

    expect(deltas).toEqual([])
  })

  it('emits only the changed prop delta (surgical)', () => {
    const s = obj({ a: 1, b: 2, c: 3 })
    const aCalls: number[] = []
    const bCalls: number[] = []
    s.prop('a').subscribe((v) => aCalls.push(v))
    s.prop('b').subscribe((v) => bCalls.push(v))

    s.setProp('a', 10)

    expect(aCalls).toEqual([1, 10])   // initial + update
    expect(bCalls).toEqual([2])        // initial only — untouched
  })

  it('handles a prop with no registered subscribers (no-op path)', () => {
    const s = obj({ a: 1 })
    // no prop('a').subscribe call — propSubscribers.get('a') is undefined
    expect(() => s.setProp('a', 2)).not.toThrow()
    expect(s.get().a).toBe(2)
  })
})

// ─── assign ───────────────────────────────────────────────────────────

describe('assign', () => {
  it('writes multiple keys and emits one prop delta per changed key', () => {
    const s = obj({ a: 1, b: 2, c: 3 })
    const deltas: ObjDelta<{ a: number; b: number; c: number }>[] = []
    s.subscribeDelta((d) => deltas.push(d))

    s.assign({ a: 10, b: 20 })

    expect(s.get()).toEqual({ a: 10, b: 20, c: 3 })
    expect(deltas).toEqual([
      { kind: 'prop', key: 'a', value: 10 },
      { kind: 'prop', key: 'b', value: 20 },
    ])
  })

  it('early-exits when no keys changed (no deltas)', () => {
    const s = obj({ a: 1, b: 2 })
    const deltas: ObjDelta<{ a: number; b: number }>[] = []
    s.subscribeDelta((d) => deltas.push(d))

    s.assign({ a: 1, b: 2 })

    expect(deltas).toEqual([])
  })

  it('emits deltas only for the keys that actually changed', () => {
    const s = obj({ a: 1, b: 2, c: 3 })
    const deltas: ObjDelta<{ a: number; b: number; c: number }>[] = []
    s.subscribeDelta((d) => deltas.push(d))

    s.assign({ a: 1, b: 20, c: 3 })

    expect(deltas).toEqual([{ kind: 'prop', key: 'b', value: 20 }])
  })

  it('adds keys not previously present', () => {
    const s = obj<{ a: number; b?: number }>({ a: 1 })
    s.assign({ b: 2 })
    expect(s.get()).toEqual({ a: 1, b: 2 })
  })

  it('handles an empty partial (early exit)', () => {
    const s = obj({ a: 1 })
    const deltas: ObjDelta<{ a: number }>[] = []
    s.subscribeDelta((d) => deltas.push(d))

    s.assign({})

    expect(deltas).toEqual([])
  })

  it('mutates all keys before emitting any delta (consistent snapshot)', () => {
    // The first subscriber firing must see the final object state — not an
    // intermediate state where only the first key was applied.
    const s = obj({ a: 1, b: 2 })
    const snapshots: Array<{ a: number; b: number }> = []
    s.prop('a').subscribe((v) => snapshots.push({ a: v, b: s.get().b }))

    s.assign({ a: 10, b: 20 })

    expect(snapshots).toEqual([
      { a: 1, b: 2 },    // initial
      { a: 10, b: 20 },  // b already updated when 'a' delta fires
    ])
  })
})

// ─── assignWith ───────────────────────────────────────────────────────

describe('assignWith', () => {
  it('computes a partial from the current object and applies it', () => {
    const s = obj({ count: 0 })
    s.assignWith((curr) => ({ count: curr.count + 1 }))
    expect(s.get().count).toBe(1)
  })

  it('passes the live object (read-only) to the callback', () => {
    const s = obj({ a: 1, b: 2 })
    let received: { a: number; b: number } | undefined
    s.assignWith((curr) => {
      received = curr as { a: number; b: number }
      return {}
    })
    expect(received).toBe(s.get())
  })

  it('no-ops when the computed partial equals the current values', () => {
    const s = obj({ count: 5 })
    const deltas: ObjDelta<{ count: number }>[] = []
    s.subscribeDelta((d) => deltas.push(d))

    s.assignWith((curr) => ({ count: curr.count }))

    expect(deltas).toEqual([])
  })
})

// ─── set ──────────────────────────────────────────────────────────────

describe('set', () => {
  it('full-replaces and emits a single set delta', () => {
    const s = obj({ a: 1, b: 2 })
    const deltas: ObjDelta<{ a: number; b: number }>[] = []
    s.subscribeDelta((d) => deltas.push(d))

    s.set({ a: 10, b: 20 })

    expect(s.get()).toEqual({ a: 10, b: 20 })
    expect(deltas).toHaveLength(1)
    expect(deltas[0]!.kind).toBe('set')
  })

  it('deletes keys absent from the new object', () => {
    const s = obj<{ a: number; b?: number }>({ a: 1, b: 2 })
    s.set({ a: 10 })
    expect(s.get()).toEqual({ a: 10 })
    expect('b' in s.get()).toBe(false)
  })

  it('adds keys not previously present', () => {
    const s = obj<{ a: number; b?: number }>({ a: 1 })
    s.set({ a: 1, b: 2 })
    expect(s.get()).toEqual({ a: 1, b: 2 })
  })

  it('no-ops when the same reference is passed', () => {
    const s = obj({ a: 1 })
    const deltas: ObjDelta<{ a: number }>[] = []
    s.subscribeDelta((d) => deltas.push(d))

    s.set(s.get() as { a: number })

    expect(deltas).toEqual([])
  })

  it('preserves the live reference (mutates in place)', () => {
    const s = obj({ a: 1, b: 2 })
    const ref = s.get() as { a: number; b: number }
    s.set({ a: 10, b: 20 })
    expect(ref).toBe(s.get())
    expect(ref.a).toBe(10)
  })

  it('notifies all prop subscribers on a set delta (non-surgical)', () => {
    const s = obj({ a: 1, b: 2, c: 3 })
    const aCalls: number[] = []
    const bCalls: number[] = []
    const cCalls: number[] = []
    s.prop('a').subscribe((v) => aCalls.push(v))
    s.prop('b').subscribe((v) => bCalls.push(v))
    s.prop('c').subscribe((v) => cCalls.push(v))

    s.set({ a: 10, b: 2, c: 3 })

    expect(aCalls).toEqual([1, 10])   // changed
    expect(bCalls).toEqual([2, 2])    // unchanged, but still fires
    expect(cCalls).toEqual([3, 3])    // unchanged, but still fires
  })

  it('handles an empty replacement object (all keys deleted)', () => {
    const s = obj<{ a?: number; b?: number }>({ a: 1, b: 2 })
    s.set({})
    expect(s.get()).toEqual({})
  })

  it('handles an empty initial object being replaced', () => {
    const s = obj<{ a?: number; b?: number }>({})
    s.set({ a: 1, b: 2 })
    expect(s.get()).toEqual({ a: 1, b: 2 })
  })
})

// ─── subscribe ────────────────────────────────────────────────────────

describe('subscribe', () => {
  it('fires immediately with the current object', () => {
    const s = obj({ a: 1 })
    const calls: Array<{ a: number }> = []
    s.subscribe((v) => calls.push({ ...v }))
    expect(calls).toEqual([{ a: 1 }])
  })

  it('fires on prop deltas', () => {
    const s = obj({ a: 1 })
    const calls: Array<{ a: number }> = []
    s.subscribe((v) => calls.push({ ...v }))
    s.setProp('a', 2)
    expect(calls).toEqual([{ a: 1 }, { a: 2 }])
  })

  it('fires on set deltas', () => {
    const s = obj({ a: 1 })
    const calls: Array<{ a: number }> = []
    s.subscribe((v) => calls.push({ ...v }))
    s.set({ a: 99 })
    expect(calls).toEqual([{ a: 1 }, { a: 99 }])
  })

  it('unsubscribe stops future notifications', () => {
    const s = obj({ a: 1 })
    const calls: Array<{ a: number }> = []
    const unsub = s.subscribe((v) => calls.push({ ...v }))
    unsub()
    s.setProp('a', 2)
    expect(calls).toHaveLength(1)
  })
})

// ─── subscribeDelta ───────────────────────────────────────────────────

describe('subscribeDelta', () => {
  it('does NOT fire immediately on registration', () => {
    const s = obj({ a: 1 })
    const deltas: ObjDelta<{ a: number }>[] = []
    s.subscribeDelta((d) => deltas.push(d))
    expect(deltas).toEqual([])
  })

  it('fires with the prop delta shape', () => {
    const s = obj({ a: 1 })
    const deltas: ObjDelta<{ a: number }>[] = []
    s.subscribeDelta((d) => deltas.push(d))
    s.setProp('a', 2)
    expect(deltas).toEqual([{ kind: 'prop', key: 'a', value: 2 }])
  })

  it('fires with a set delta on full replace', () => {
    const s = obj({ a: 1 })
    const deltas: ObjDelta<{ a: number }>[] = []
    s.subscribeDelta((d) => deltas.push(d))
    s.set({ a: 99 })
    expect(deltas).toHaveLength(1)
    expect(deltas[0]!.kind).toBe('set')
  })

  it('unsubscribe stops future delta notifications', () => {
    const s = obj({ a: 1 })
    const deltas: ObjDelta<{ a: number }>[] = []
    const unsub = s.subscribeDelta((d) => deltas.push(d))
    unsub()
    s.setProp('a', 2)
    expect(deltas).toEqual([])
  })
})

// ─── untrack ──────────────────────────────────────────────────────────

describe('untrack', () => {
  it('returns the live object reference', () => {
    const s = obj({ a: 1 })
    expect(s.untrack()).toBe(s.get())
  })

  it('does NOT register as a computed dependency', () => {
    const s = obj({ a: 1 })
    let runs = 0
    const c = computed(() => { runs++; return s.untrack().a })
    expect(c.get()).toBe(1)
    expect(runs).toBe(1)

    s.setProp('a', 2)
    expect(runs).toBe(1)   // untracked — no recompute
    expect(c.get()).toBe(1) // cached value
  })
})

// ─── integration ──────────────────────────────────────────────────────

describe('integration', () => {
  it('whole-obj, delta, and prop subscribers all fire on setProp', () => {
    const s = obj({ a: 1, b: 2 })
    const objCalls: Array<{ a: number; b: number }> = []
    const deltaCalls: ObjDelta<{ a: number; b: number }>[] = []
    const propCalls: number[] = []
    s.subscribe((v) => objCalls.push({ ...v }))
    s.subscribeDelta((d) => deltaCalls.push(d))
    s.prop('a').subscribe((v) => propCalls.push(v))

    s.setProp('a', 99)

    expect(objCalls).toHaveLength(2)     // initial + update
    expect(deltaCalls).toHaveLength(1)   // no initial
    expect(propCalls).toEqual([1, 99])
  })

  it('assign emits one prop subscriber fire per changed key', () => {
    const s = obj({ a: 1, b: 2 })
    const aCalls: number[] = []
    const bCalls: number[] = []
    s.prop('a').subscribe((v) => aCalls.push(v))
    s.prop('b').subscribe((v) => bCalls.push(v))

    s.assign({ a: 10, b: 20 })

    expect(aCalls).toEqual([1, 10])
    expect(bCalls).toEqual([2, 20])
  })

  it('set fires prop subscribers even for props whose values are unchanged', () => {
    const s = obj({ a: 1, b: 2 })
    const bCalls: number[] = []
    s.prop('b').subscribe((v) => bCalls.push(v))

    s.set({ a: 10, b: 2 })

    expect(bCalls).toEqual([2, 2])  // fired twice with the unchanged value
  })
})

// ─── persistence ──────────────────────────────────────────────────────

describe('persistence', () => {
  it('reads the initial value from localStorage when present', () => {
    localStorage.setItem('simple', JSON.stringify({ a: 99 }))
    const s = obj<{ a: number }>({ a: 1 }, { localStorage: 'simple' })
    expect(s.get()).toEqual({ a: 99 })
  })

  it('uses the initial value when localStorage is empty', () => {
    const s = obj<{ a: number }>({ a: 1 }, { localStorage: 'simple' })
    expect(s.get()).toEqual({ a: 1 })
  })

  it('uses the initial value when localStorage contains invalid JSON', () => {
    localStorage.setItem('simple', 'not json')
    const s = obj<{ a: number }>({ a: 1 }, { localStorage: 'simple' })
    expect(s.get()).toEqual({ a: 1 })
  })

  it('ignores a non-object stored value (string)', () => {
    localStorage.setItem('simple', JSON.stringify('hello'))
    const s = obj<{ a: number }>({ a: 1 }, { localStorage: 'simple' })
    expect(s.get()).toEqual({ a: 1 })
  })

  it('ignores a null stored value', () => {
    localStorage.setItem('simple', 'null')
    const s = obj<{ a: number }>({ a: 1 }, { localStorage: 'simple' })
    expect(s.get()).toEqual({ a: 1 })
  })

  it('writes on setProp (leading-edge debounce fires immediately)', () => {
    const s = obj<{ count: number }>({ count: 0 }, { localStorage: 'count' })
    s.setProp('count', 5)
    expect(JSON.parse(localStorage.getItem('count')!)).toEqual({ count: 5 })
  })

  it('writes on assign', () => {
    const s = obj<{ a: number; b: number }>(
      { a: 0, b: 0 },
      { localStorage: 'pair' },
    )
    s.assign({ a: 1, b: 2 })
    expect(JSON.parse(localStorage.getItem('pair')!)).toEqual({ a: 1, b: 2 })
  })

  it('writes on set', () => {
    const s = obj<{ a: number }>({ a: 0 }, { localStorage: 'val' })
    s.set({ a: 42 })
    expect(JSON.parse(localStorage.getItem('val')!)).toEqual({ a: 42 })
  })
})

// ─── defensive / unreachable-via-API branches ─────────────────────────
//
// `get.ts` guards `if (state.signalRef.current) track(...)`. Through the
// public API, signalRef.current is always set before get() is reachable,
// so the falsy branch needs hand-crafted state to exercise. Same reason
// for the `?.` in prop.ts's __id getter (covered in prop.test.ts).

describe('defensive state branches', () => {
  it('get() works when signalRef.current is undefined', () => {
    const state: ObjState<{ a: number }> = {
      obj: { a: 1 },
      objSubscribers: new Set(),
      deltaSubscribers: new Set(),
      propSubscribers: new Map(),
      propSignals: new Map(),
      persistWrite: () => { },
      emit: () => { },
      signalRef: { current: undefined },
    }
    expect(get(state)()).toEqual({ a: 1 })
  })
})

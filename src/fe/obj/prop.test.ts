// src/fe/obj/prop.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { obj } from './obj.ts'
import { prop } from './prop.ts'
import { computed } from '../computed.ts'
import { resetTestState } from '../../testing/resetTestState.ts'
import type { ObjState, ObjDelta } from '../../types.ts'

beforeEach(() => { resetTestState() })

// ─── basic shape ──────────────────────────────────────────────────────

describe('prop — shape', () => {
  it('returns a PropSignal with __kind "propSignal"', () => {
    const s = obj({ a: 1 })
    expect(s.prop('a').__kind).toBe('propSignal')
  })

  it('get() returns the current value', () => {
    const s = obj({ a: 42 })
    expect(s.prop('a').get()).toBe(42)
  })

  it('get() reflects subsequent setProp mutations', () => {
    const s = obj({ a: 1 })
    const p = s.prop('a')
    s.setProp('a', 99)
    expect(p.get()).toBe(99)
  })

  it('get() reflects subsequent assign mutations', () => {
    const s = obj({ a: 1, b: 2 })
    const p = s.prop('a')
    s.assign({ a: 10, b: 20 })
    expect(p.get()).toBe(10)
  })

  it('get() reflects subsequent set mutations', () => {
    const s = obj({ a: 1, b: 2 })
    const p = s.prop('a')
    s.set({ a: 10, b: 20 })
    expect(p.get()).toBe(10)
  })
})

// ─── caching ──────────────────────────────────────────────────────────

describe('prop — caching', () => {
  it('returns the same PropSignal instance per key', () => {
    const s = obj({ a: 1, b: 2 })
    expect(s.prop('a')).toBe(s.prop('a'))
  })

  it('returns distinct PropSignal instances for different keys', () => {
    const s = obj({ a: 1, b: 2 })
    expect(s.prop('a')).not.toBe(s.prop('b'))
  })

  it('repeated calls do not register duplicate subscribers', () => {
    const s = obj({ a: 1 })
    const calls: number[] = []
    s.prop('a').subscribe((v) => calls.push(v))
    s.prop('a').subscribe((v) => calls.push(v))  // second subscribe on same cached instance

    s.setProp('a', 2)

    // Both subscribe() calls fired immediately (2 initial), then both fire on change (2 updates) = 4
    expect(calls).toEqual([1, 1, 2, 2])
  })
})

// ─── subscription semantics ───────────────────────────────────────────

describe('prop — subscribe', () => {
  it('fires immediately with the current value', () => {
    const s = obj({ a: 1 })
    const calls: number[] = []
    s.prop('a').subscribe((v) => calls.push(v))
    expect(calls).toEqual([1])
  })

  it('fires only for its own key', () => {
    const s = obj({ a: 1, b: 2 })
    const aCalls: number[] = []
    const bCalls: number[] = []
    s.prop('a').subscribe((v) => aCalls.push(v))
    s.prop('b').subscribe((v) => bCalls.push(v))

    s.setProp('a', 10)
    expect(aCalls).toEqual([1, 10])
    expect(bCalls).toEqual([2])

    s.setProp('b', 20)
    expect(aCalls).toEqual([1, 10])  // unchanged
    expect(bCalls).toEqual([2, 20])
  })

  it('fires when the value is re-set to the same value via set (non-surgical)', () => {
    const s = obj({ a: 1, b: 2 })
    const aCalls: number[] = []
    s.prop('a').subscribe((v) => aCalls.push(v))

    s.set({ a: 1, b: 20 })

    expect(aCalls).toEqual([1, 1])  // initial + set delta (unchanged value)
  })

  it('does NOT fire on unrelated prop assign', () => {
    const s = obj({ a: 1, b: 2 })
    const aCalls: number[] = []
    s.prop('a').subscribe((v) => aCalls.push(v))

    s.assign({ b: 20 })

    expect(aCalls).toEqual([1])
  })

  it('unsubscribe stops that subscriber only (isolation)', () => {
    const s = obj({ a: 1 })
    const calls1: number[] = []
    const calls2: number[] = []
    const unsub1 = s.prop('a').subscribe((v) => calls1.push(v))
    s.prop('a').subscribe((v) => calls2.push(v))

    unsub1()
    s.setProp('a', 2)

    expect(calls1).toEqual([1])
    expect(calls2).toEqual([1, 2])
  })
})

// ─── set delegation ───────────────────────────────────────────────────

describe('prop — set', () => {
  it('writes through to the parent object via setProp', () => {
    const s = obj({ a: 1, b: 2 })
    const deltas: ObjDelta<{ a: number; b: number }>[] = []
    s.subscribeDelta((d) => deltas.push(d))

    s.prop('a').set(99)

    expect(s.get().a).toBe(99)
    expect(deltas).toEqual([{ kind: 'prop', key: 'a', value: 99 }])
  })

  it('no-ops when Object.is-equal (no delta, no notification)', () => {
    const s = obj({ a: 1 })
    const deltas: ObjDelta<{ a: number }>[] = []
    const calls: number[] = []
    s.subscribeDelta((d) => deltas.push(d))
    s.prop('a').subscribe((v) => calls.push(v))

    s.prop('a').set(1)

    expect(deltas).toEqual([])
    expect(calls).toEqual([1])  // only initial — no update
  })

  it('notifies other prop subscribers on the same key', () => {
    const s = obj({ a: 1 })
    const calls1: number[] = []
    const calls2: number[] = []
    s.prop('a').subscribe((v) => calls1.push(v))
    s.prop('a').subscribe((v) => calls2.push(v))

    s.prop('a').set(99)

    expect(calls1).toEqual([1, 99])
    expect(calls2).toEqual([1, 99])
  })

  it('writes to a key that did not previously exist', () => {
    const s = obj<{ a: number; b?: number }>({ a: 1 })
    s.prop('b').set(2)
    expect(s.get().b).toBe(2)
  })
})

// ─── __id ─────────────────────────────────────────────────────────────

describe('prop — __id', () => {
  it('resolves to <parentId>.<key> when the parent has an __id', () => {
    const s = obj({ a: 1 }) as any
    s.__id = 'home.form'
    expect(s.prop('a').__id).toBe('home.form.a')
  })

  it('returns .<key> when the parent has no __id', () => {
    const s = obj({ a: 1 })
    expect(s.prop('a').__id).toBe('.a')
  })

  it('reflects a parent __id assigned after prop() was called (lazy getter)', () => {
    const s = obj({ a: 1 }) as any
    const p = s.prop('a')
    expect(p.__id).toBe('.a')          // parent has no __id yet
    s.__id = 'home.form'
    expect(p.__id).toBe('home.form.a') // reflects the new id
  })

  it('returns .<key> when signalRef.current is undefined (defensive)', () => {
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
    expect(prop(state)('a').__id).toBe('.a')
  })
})

// ─── tracking ─────────────────────────────────────────────────────────

describe('prop — tracking', () => {
  it('get() registers surgically as a computed dependency', () => {
    const s = obj({ a: 1, b: 2 })
    let runs = 0
    const c = computed(() => { runs++; return s.prop('a').get() })
    expect(c.get()).toBe(1)
    expect(runs).toBe(1)

    s.setProp('a', 2)
    expect(runs).toBe(2)

    // unrelated prop change must NOT re-trigger the computed
    s.setProp('b', 99)
    expect(runs).toBe(2)
  })

  it('untrack() reads the value without registering as a computed dependency', () => {
    const s = obj({ a: 1 })
    let runs = 0
    const c = computed(() => { runs++; return s.prop('a').untrack() })
    expect(c.get()).toBe(1)
    expect(runs).toBe(1)

    s.setProp('a', 2)
    expect(runs).toBe(1)      // untracked — no recompute
    expect(c.get()).toBe(1)   // cached value
  })

  it('get() returns the correct value on the first read', () => {
    const s = obj({ a: 42 })
    expect(s.prop('a').get()).toBe(42)
  })

  it('multiple computeds sharing a prop both recompute on change', () => {
    const s = obj({ a: 1 })
    let runs1 = 0
    let runs2 = 0
    const c1 = computed(() => { runs1++; return s.prop('a').get() })
    const c2 = computed(() => { runs2++; return s.prop('a').get() })
    c1.get(); c2.get()
    expect(runs1).toBe(1)
    expect(runs2).toBe(1)

    s.setProp('a', 2)
    expect(runs1).toBe(2)
    expect(runs2).toBe(2)
  })
})

// ─── defensive (state-crafted) ────────────────────────────────────────

describe('prop — defensive state branches', () => {
  it('constructs a prop signal without a signalRef.current (no track on get)', () => {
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
    // get() must not throw when signalRef.current is undefined
    expect(prop(state)('a').get()).toBe(1)
  })
})

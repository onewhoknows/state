// src/runtime/transferSignals.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { transferSignals } from './transferSignals.ts'
import { signal } from '../fe/signal.ts'
import { computed } from '../fe/computed.ts'
import { eventListener } from '../fe/eventListener.ts'
import { signalsByKey } from '../fe/persist/signalsByKey.ts'
import { clearRegistry, lookup, register } from './registry.ts'


describe('transferSignals — signals', () => {
  it('copies the current value from old signal to new signal', () => {
    const oldSig = signal(42)
    const newSig = signal(0)

    transferSignals({ x: oldSig }, { x: newSig })

    expect(newSig.get()).toBe(42)
  })

  it('transfers subscribers from old signal to new signal', () => {
    const oldSig = signal(0)
    const newSig = signal(0)
    const sub = vi.fn()
    oldSig.subscribe(sub)
    sub.mockClear()

    transferSignals({ x: oldSig }, { x: newSig })
    newSig.set(99)

    expect(sub).toHaveBeenCalledWith(99)
  })

  it('transferred subscriber is called immediately with the transferred value', () => {
    const oldSig = signal(7)
    const newSig = signal(0)
    const sub = vi.fn()
    oldSig.subscribe(sub)
    sub.mockClear()

    transferSignals({ x: oldSig }, { x: newSig })

    expect(sub).toHaveBeenCalledWith(7)
  })

  it('handles multiple subscribers', () => {
    const oldSig = signal(0)
    const newSig = signal(0)
    const a = vi.fn()
    const b = vi.fn()
    oldSig.subscribe(a)
    oldSig.subscribe(b)
    a.mockClear()
    b.mockClear()

    transferSignals({ x: oldSig }, { x: newSig })
    newSig.set(5)

    expect(a).toHaveBeenCalledWith(5)
    expect(b).toHaveBeenCalledWith(5)
  })
})

describe('transferSignals — computeds', () => {
  it('transfers subscribers from old computed to new computed', () => {
    const oldNum = signal(1)
    const oldComp = computed(() => oldNum.get() * 2)
    const newNum = signal(1)
    const newComp = computed(() => newNum.get() * 2)

    const sub = vi.fn()
    oldComp.subscribe(sub)
    sub.mockClear()

    transferSignals({ c: oldComp }, { c: newComp })

    // subscribe triggers evaluation → subscriber called with current computed value
    expect(sub).toHaveBeenCalledWith(2)
  })

  it('transferred computed subscriber receives future updates', () => {
    const oldNum = signal(1)
    const oldComp = computed(() => oldNum.get() * 2)
    const newNum = signal(1)
    const newComp = computed(() => newNum.get() * 2)

    const sub = vi.fn()
    oldComp.subscribe(sub)
    sub.mockClear()

    transferSignals({ c: oldComp }, { c: newComp })
    sub.mockClear()

    newNum.set(5)

    expect(sub).toHaveBeenCalledWith(10)
  })
})

describe('transferSignals — signals + computeds together', () => {
  it('transfers both when keys are alphabetically ordered with signals first', () => {
    const oldN1 = signal(3)
    const oldN2 = signal(4)
    const oldSum = computed(() => oldN1.get() + oldN2.get())
    const newN1 = signal(0)
    const newN2 = signal(0)
    const newSum = computed(() => newN1.get() + newN2.get())

    const sub = vi.fn()
    oldSum.subscribe(sub)
    sub.mockClear()

    transferSignals(
      { n1: oldN1, n2: oldN2, sum: oldSum },
      { n1: newN1, n2: newN2, sum: newSum },
    )

    expect(sub).toHaveBeenCalledWith(7)
  })
})

describe('transferSignals — edge cases', () => {
  it('skips keys present in old but not new', () => {
    const oldSig = signal(0)
    expect(() => transferSignals({ x: oldSig }, {})).not.toThrow()
  })

  it('skips keys present in new but not old (new key — no transfer)', () => {
    const newSig = signal(0)
    expect(() => transferSignals({}, { x: newSig })).not.toThrow()
  })

  it('skips keys where the __kind differs between old and new', () => {
    const oldSig = signal(0)
    const newComp = computed(() => 1)
    expect(() => transferSignals({ x: oldSig }, { x: newComp })).not.toThrow()
  })

  it('skips actions (no state to transfer)', () => {
    const oldAction = eventListener(() => { })
    const newAction = eventListener(() => { })
    expect(() => transferSignals({ x: oldAction }, { x: newAction })).not.toThrow()
  })

  it('handles missing old or new value at a key', () => {
    const sig = signal(0)
    expect(() =>
      transferSignals({ x: undefined }, { x: sig }),
    ).not.toThrow()
    expect(() =>
      transferSignals({ x: sig }, { x: undefined }),
    ).not.toThrow()
  })

  it('transfers signals before computeds regardless of alphabetical key order', () => {
    const oldZ = signal(5)
    const oldA = computed(() => oldZ.get() * 2)
    const newZ = signal(0)
    const newA = computed(() => newZ.get() * 2)

    const sub = vi.fn()
    oldA.subscribe(sub)
    sub.mockClear()

    transferSignals(
      { aComputed: oldA, zSignal: oldZ },
      { aComputed: newA, zSignal: newZ },
    )

    // Signal transfers first → newZ=5 → computed evaluates 10 → subscriber called once
    expect(sub).toHaveBeenCalledTimes(1)
    expect(sub).toHaveBeenCalledWith(10)
  })

  it('sorts non-signal/non-computed values after signals and computeds', () => {
    const oldSig = signal(1)
    const oldAct = eventListener(() => { })
    const newSig = signal(0)
    const newAct = eventListener(() => { })

    expect(() =>
      transferSignals(
        { act: oldAct, sig: oldSig },
        { act: newAct, sig: newSig },
      ),
    ).not.toThrow()
    expect(newSig.get()).toBe(1)
  })
})


// (add to existing imports)

describe('transferSignals — persist cleanup', () => {
  beforeEach(() => {
    signalsByKey.clear()
  })

  it('removes the old signal from signalsByKey on transfer', () => {
    const oldSig = signal('old', { localStorage: 'test-key' })
    const newSig = signal('new', { localStorage: 'test-key' })

    // Both registered
    expect(signalsByKey.get('test-key')).toHaveLength(2)

    transferSignals({ x: oldSig }, { x: newSig })

    // Old removed — only new remains
    const entries = signalsByKey.get('test-key')
    expect(entries).toHaveLength(1)
    expect(entries![0]!.signal).toBe(newSig)
  })

  it('removes the persist key when no new signal registers', () => {
    const oldSig = signal('old', { localStorage: 'test-key' })
    const newSig = signal('new') // no persist option

    expect(signalsByKey.get('test-key')).toHaveLength(1)

    transferSignals({ x: oldSig }, { x: newSig })

    expect(signalsByKey.get('test-key')).toBeUndefined()
  })

  it('preserves other signals sharing the same persist key', () => {
    const oldSigA = signal('a', { localStorage: 'shared' })
    const oldSigB = signal('b', { localStorage: 'shared' })
    const newSigA = signal('a2', { localStorage: 'shared' })

    // Now: [oldSigA, oldSigB, newSigA]
    expect(signalsByKey.get('shared')).toHaveLength(3)

    transferSignals({ a: oldSigA }, { a: newSigA })

    // oldSigA removed; oldSigB and newSigA remain
    const entries = signalsByKey.get('shared')
    expect(entries).toHaveLength(2)
    expect(entries!.map((e) => e.signal)).toEqual([oldSigB, newSigA])
  })

  it('does not affect other persist keys', () => {
    const a = signal('a', { localStorage: 'key-a' })
    const b = signal('b', { localStorage: 'key-b' })
    const aNew = signal('a2', { localStorage: 'key-a' })

    transferSignals({ a }, { a: aNew })

    expect(signalsByKey.get('key-a')).toHaveLength(1)
    expect(signalsByKey.get('key-b')).toHaveLength(1)
    expect(signalsByKey.get('key-b')![0]!.signal).toBe(b)
  })

  it('is a no-op when old signal has no persist entry', () => {
    const oldSig = signal('old') // no persist
    const newSig = signal('new') // no persist

    expect(() => transferSignals({ x: oldSig }, { x: newSig })).not.toThrow()
    expect(signalsByKey.size).toBe(0)
  })
})

describe('transferSignals — removed keys cleanup', () => {
  beforeEach(() => {
    clearRegistry()
  })

  it('unregisters keys removed from the state file', () => {
    const oldSig = Object.assign(signal(''), { __id: 'calc.removed' } as const)
    register({ removed: oldSig })
    expect(lookup('calc.removed')).toBe(oldSig)

    transferSignals({ removed: oldSig }, {})

    expect(lookup('calc.removed')).toBeUndefined()
  })

  it('removes old signal from persist map when key is removed', () => {
    const oldSig = signal('value', { localStorage: 'calc-key' })
    Object.assign(oldSig, { __id: 'calc.persisted' })
    register({ persisted: oldSig })
    expect(signalsByKey.get('calc-key')).toHaveLength(1)

    transferSignals({ persisted: oldSig }, {})

    expect(signalsByKey.get('calc-key')).toBeUndefined()
  })

  it('leaves other entries in the registry untouched', () => {
    const a = Object.assign(signal(1), { __id: 'calc.a' } as const)
    const b = Object.assign(signal(2), { __id: 'calc.b' } as const)
    register({ a, b })

    transferSignals({ a }, {})

    expect(lookup('calc.a')).toBeUndefined()
    expect(lookup('calc.b')).toBe(b)
  })

  it('handles mixed case: some keys kept, some removed', () => {
    const oldA = Object.assign(signal(1), { __id: 'calc.a' } as const)
    const oldB = Object.assign(signal(2), { __id: 'calc.b' } as const)
    const newA = Object.assign(signal(10), { __id: 'calc.a' } as const)
    register({ a: oldA, b: oldB })
    register({ a: newA })

    transferSignals({ a: oldA, b: oldB }, { a: newA })

    expect(lookup('calc.a')).toBe(newA)
    expect(lookup('calc.b')).toBeUndefined()
  })

  it('unregisters a removed computed', () => {
    const oldComp = Object.assign(computed(() => 1), { __id: 'calc.c' } as const)
    register({ c: oldComp })

    transferSignals({ c: oldComp }, {})

    expect(lookup('calc.c')).toBeUndefined()
  })

  it('unregisters a removed action', () => {
    const oldAction = Object.assign(eventListener(() => { }), { __id: 'calc.act' } as const)
    register({ act: oldAction })

    transferSignals({ act: oldAction }, {})

    expect(lookup('calc.act')).toBeUndefined()
  })

  it('is safe for orphan keys (not in registry)', () => {
    const oldSig = Object.assign(signal(''), { __id: 'calc.orphan' } as const)
    // Not registered
    expect(lookup('calc.orphan')).toBeUndefined()

    expect(() => transferSignals({ orphan: oldSig }, {})).not.toThrow()
    expect(lookup('calc.orphan')).toBeUndefined()
  })
})

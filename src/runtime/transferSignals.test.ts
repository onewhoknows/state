// src/runtime/transferSignals.test.ts

import { describe, it, expect, vi } from 'vitest'
import { transferSignals } from './transferSignals.ts'
import { signal } from '../fe/signal.ts'
import { computed } from '../fe/computed.ts'
import { eventListener } from '../fe/eventListener.ts'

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

// src/runtime/transferSignals/transferSignals.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./transferSignal.ts', () => ({ transferSignal: vi.fn() }))
vi.mock('./transferComputed.ts', () => ({ transferComputed: vi.fn() }))
vi.mock('./transferArray.ts', () => ({ transferArray: vi.fn() }))
vi.mock('./handleRemovedKey.ts', () => ({ handleRemovedKey: vi.fn() }))

import { transferSignals } from './transferSignals.ts'
import { transferSignal } from './transferSignal.ts'
import { transferComputed } from './transferComputed.ts'
import { transferArray } from './transferArray.ts'
import { handleRemovedKey } from './handleRemovedKey.ts'
import { obj } from '../../fe/obj/obj.ts'


beforeEach(() => {
  vi.clearAllMocks()
})

describe('transferSignals — kind dispatch', () => {
  it('dispatches signal → signal', () => {
    const oldSig = { __kind: 'signal', __id: 'x' }
    const newSig = { __kind: 'signal', __id: 'x' }
    transferSignals({ x: oldSig }, { x: newSig })

    expect(transferSignal).toHaveBeenCalledWith(oldSig, newSig)
  })

  it('dispatches computed → computed', () => {
    const oldC = { __kind: 'computed', __id: 'x' }
    const newC = { __kind: 'computed', __id: 'x' }
    transferSignals({ x: oldC }, { x: newC })

    expect(transferComputed).toHaveBeenCalledWith(oldC, newC)
  })

  it('dispatches array → array (covers line 35)', () => {
    const oldA = { __kind: 'array', __id: 'x' }
    const newA = { __kind: 'array', __id: 'x' }
    transferSignals({ x: oldA }, { x: newA })

    expect(transferArray).toHaveBeenCalledWith(oldA, newA)
  })

  it('skips mismatched kinds', () => {
    const oldSig = { __kind: 'signal', __id: 'x' }
    const newA = { __kind: 'array', __id: 'x' }
    transferSignals({ x: oldSig }, { x: newA })

    expect(transferSignal).not.toHaveBeenCalled()
    expect(transferComputed).not.toHaveBeenCalled()
    expect(transferArray).not.toHaveBeenCalled()
  })
})

describe('transferSignals — missing values', () => {
  it('handles removed keys (present in old, absent in new)', () => {
    const oldSig = { __kind: 'signal', __id: 'x' }
    transferSignals({ x: oldSig }, {})

    expect(handleRemovedKey).toHaveBeenCalledWith(oldSig)
    expect(transferSignal).not.toHaveBeenCalled()
  })

  it('skips when old value is undefined (covers line 29)', () => {
    // `Object.keys({ x: undefined })` includes 'x' but oldProxy['x'] is
    // falsy — line 25 passes (newVal is truthy) and line 29 hits.
    const newSig = { __kind: 'signal', __id: 'x' }
    transferSignals({ x: undefined }, { x: newSig })

    expect(transferSignal).not.toHaveBeenCalled()
    expect(transferComputed).not.toHaveBeenCalled()
    expect(transferArray).not.toHaveBeenCalled()
    expect(handleRemovedKey).not.toHaveBeenCalled()
  })

  it('ignores keys added in newProxy (not in oldProxy)', () => {
    // Added keys are brand-new signals — nothing to transfer. Loop only
    // iterates oldProxy keys so added keys are naturally skipped.
    const newSig = { __kind: 'signal', __id: 'x' }
    transferSignals({}, { x: newSig })

    expect(transferSignal).not.toHaveBeenCalled()
    expect(handleRemovedKey).not.toHaveBeenCalled()
  })
})

describe('transferSignals — ordering', () => {
  it('transfers signals before arrays (kind order)', () => {
    const oldSig = { __kind: 'signal', __id: 's' }
    const newSig = { __kind: 'signal', __id: 's' }
    const oldArr = { __kind: 'array', __id: 'a' }
    const newArr = { __kind: 'array', __id: 'a' }

    // oldProxy key order is array-then-signal; sortKeysByKind reorders
    // signals (kindOrder 0) before arrays (kindOrder 2).
    transferSignals({ a: oldArr, s: oldSig }, { a: newArr, s: newSig })

    const sigOrder = vi.mocked(transferSignal).mock.invocationCallOrder[0]!
    const arrOrder = vi.mocked(transferArray).mock.invocationCallOrder[0]!
    expect(sigOrder).toBeLessThan(arrOrder)
  })
})

describe('transferSignals — object dispatch', () => {
  it('transfers object signals via transferObj', () => {
    const oldObj = obj({ a: 1, b: 2 })
    const newObj = obj({ a: 0, b: 0 })

    transferSignals({ form: oldObj }, { form: newObj })

    expect(newObj.get()).toEqual({ a: 1, b: 2 })
  })

  it('transfers object subscribers on HMR', () => {
    const oldObj = obj({ a: 1 })
    const newObj = obj({ a: 0 })
    const calls: Array<{ a: number }> = []
    oldObj.subscribe((v) => calls.push({ ...v }))

    transferSignals({ form: oldObj }, { form: newObj })
    calls.length = 0
    newObj.setProp('a', 99)

    expect(calls).toEqual([{ a: 99 }])
  })
})

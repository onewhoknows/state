// src/fe/arr/shift.test.ts

import { describe, it, expect, vi } from 'vitest'
import { shift } from './shift.ts'
import type { ArrState, ArrayDelta } from '../../types.ts'

function makeState<T>(items: T[] = []) {
  const emitSpy = vi.fn<(delta: ArrayDelta<T>) => void>()
  const persistWriteSpy = vi.fn<() => void>()
  const state: ArrState<T> = {
    items: [...items],
    listSubscribers: new Set(),
    deltaSubscribers: new Set(),
    persistWrite: persistWriteSpy,
    emit: emitSpy,
    signalRef: { current: undefined },
  }
  return { state, emitSpy, persistWriteSpy }
}

describe('shift', () => {
  it('removes and returns first item', () => {
    const { state, emitSpy } = makeState([1, 2, 3])
    expect(shift(state)()).toBe(1)
    expect(state.items).toEqual([2, 3])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'remove', index: 0 })
  })

  it('returns undefined on empty array', () => {
    const { state, emitSpy } = makeState<number>([])
    expect(shift(state)()).toBeUndefined()
    expect(emitSpy).not.toHaveBeenCalled()
  })
})

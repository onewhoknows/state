// src/fe/arr/removeAt.test.ts

import { describe, it, expect, vi } from 'vitest'
import { removeAt } from './removeAt.ts'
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

describe('removeAt', () => {
  it('removes item at index', () => {
    const { state, emitSpy } = makeState([1, 2, 3])
    removeAt(state)(1)
    expect(state.items).toEqual([1, 3])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'remove', index: 1 })
  })

  it('ignores negative index', () => {
    const { state, emitSpy } = makeState([1])
    removeAt(state)(-1)
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('ignores out-of-bounds index', () => {
    const { state, emitSpy } = makeState([1])
    removeAt(state)(5)
    expect(emitSpy).not.toHaveBeenCalled()
  })
})

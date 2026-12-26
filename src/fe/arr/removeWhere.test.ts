// src/fe/arr/removeWhere.test.ts

import { describe, it, expect, vi } from 'vitest'
import { removeWhere } from './removeWhere.ts'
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

describe('removeWhere', () => {
  it('removes matching items, deltas from highest index down', () => {
    const { state, emitSpy } = makeState([1, 2, 3, 4, 5])
    removeWhere(state)((n) => n % 2 === 0)
    expect(state.items).toEqual([1, 3, 5])
    expect(emitSpy).toHaveBeenNthCalledWith(1, { kind: 'remove', index: 3 })
    expect(emitSpy).toHaveBeenNthCalledWith(2, { kind: 'remove', index: 1 })
  })

  it('is a no-op when no items match', () => {
    const { state, emitSpy } = makeState([1, 2])
    removeWhere(state)((n) => n > 10)
    expect(emitSpy).not.toHaveBeenCalled()
  })
})

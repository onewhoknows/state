// src/fe/arr/updateAt.test.ts

import { describe, it, expect, vi } from 'vitest'
import { updateAt } from './updateAt.ts'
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

describe('updateAt', () => {
  it('replaces the item at the index', () => {
    const { state, emitSpy } = makeState([1, 2, 3])
    updateAt(state)(1, (c) => c * 10)
    expect(state.items).toEqual([1, 20, 3])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'update', index: 1, item: 20 })
  })

  it('short-circuits when fn returns the same value (Object.is)', () => {
    const { state, emitSpy, persistWriteSpy } = makeState([1, 2])
    updateAt(state)(0, (c) => c)
    expect(emitSpy).not.toHaveBeenCalled()
    expect(persistWriteSpy).not.toHaveBeenCalled()
  })

  it('ignores negative index', () => {
    const { state, emitSpy } = makeState([1])
    updateAt(state)(-1, () => 9)
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('ignores out-of-bounds index', () => {
    const { state, emitSpy } = makeState([1])
    updateAt(state)(5, () => 9)
    expect(emitSpy).not.toHaveBeenCalled()
  })
})

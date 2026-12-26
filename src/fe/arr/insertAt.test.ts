// src/fe/arr/insertAt.test.ts

import { describe, it, expect, vi } from 'vitest'
import { insertAt } from './insertAt.ts'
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

describe('insertAt', () => {
  it('inserts item at index', () => {
    const { state, emitSpy } = makeState([1, 3])
    insertAt(state)(1, 2)
    expect(state.items).toEqual([1, 2, 3])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'add', index: 1, item: 2 })
  })

  it('inserts at end (index === length)', () => {
    const { state } = makeState([1, 2])
    insertAt(state)(2, 3)
    expect(state.items).toEqual([1, 2, 3])
  })

  it('ignores negative index', () => {
    const { state, emitSpy } = makeState([1])
    insertAt(state)(-1, 9)
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('ignores index > length', () => {
    const { state, emitSpy } = makeState([1])
    insertAt(state)(5, 9)
    expect(emitSpy).not.toHaveBeenCalled()
  })
})

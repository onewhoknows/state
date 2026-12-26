// src/fe/arr/move.test.ts

import { describe, it, expect, vi } from 'vitest'
import { move } from './move.ts'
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

describe('move', () => {
  it('moves forward (from < to)', () => {
    const { state, emitSpy } = makeState(['a', 'b', 'c', 'd'])
    move(state)(1, 3)
    expect(state.items).toEqual(['a', 'c', 'd', 'b'])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'move', from: 1, to: 3 })
  })

  it('moves backward (from > to)', () => {
    const { state } = makeState(['a', 'b', 'c', 'd'])
    move(state)(3, 1)
    expect(state.items).toEqual(['a', 'd', 'b', 'c'])
  })

  it('is a no-op when from === to', () => {
    const { state, emitSpy } = makeState(['a', 'b'])
    move(state)(1, 1)
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('ignores out-of-bounds from', () => {
    const { state, emitSpy } = makeState(['a'])
    move(state)(-1, 0)
    move(state)(5, 0)
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('ignores out-of-bounds to', () => {
    const { state, emitSpy } = makeState(['a'])
    move(state)(0, -1)
    move(state)(0, 5)
    expect(emitSpy).not.toHaveBeenCalled()
  })
})

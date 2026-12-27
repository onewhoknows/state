// src/fe/arr/unshift.test.ts

import { describe, it, expect, vi } from 'vitest'
import { unshift } from './unshift.ts'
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

describe('unshift', () => {
  it('prepends items and emits add deltas at index 0, 1, ...', () => {
    const { state, emitSpy } = makeState([3])
    unshift(state)(1, 2)
    expect(state.items).toEqual([1, 2, 3])
    expect(emitSpy).toHaveBeenNthCalledWith(1, { kind: 'add', index: 0, item: 1 })
    expect(emitSpy).toHaveBeenNthCalledWith(2, { kind: 'add', index: 1, item: 2 })
  })

  it('is a no-op with no beArgs', () => {
    const { state, emitSpy } = makeState([1])
    unshift(state)()
    expect(emitSpy).not.toHaveBeenCalled()
  })
})

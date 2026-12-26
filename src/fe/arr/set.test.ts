// src/fe/arr/set.test.ts

import { describe, it, expect, vi } from 'vitest'
import { set } from './set.ts'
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

describe('set', () => {
  it('replaces all content and emits set delta', () => {
    const { state, emitSpy } = makeState([1, 2])
    set(state)([10, 20, 30])
    expect(state.items).toEqual([10, 20, 30])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'set', list: [10, 20, 30] })
  })

  it('no-op when same array reference', () => {
    const { state, emitSpy } = makeState([1, 2])
    set(state)(state.items)
    expect(emitSpy).not.toHaveBeenCalled()
  })
})

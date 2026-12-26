// src/fe/arr/pop.test.ts

import { describe, it, expect, vi } from 'vitest'
import { pop } from './pop.ts'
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

describe('pop', () => {
  it('removes the last item and returns it', () => {
    const { state, emitSpy } = makeState([1, 2, 3])
    expect(pop(state)()).toBe(3)
    expect(state.items).toEqual([1, 2])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'remove', index: 2 })
  })

  it('returns undefined on empty array (no delta)', () => {
    const { state, emitSpy, persistWriteSpy } = makeState<number>([])
    expect(pop(state)()).toBeUndefined()
    expect(emitSpy).not.toHaveBeenCalled()
    expect(persistWriteSpy).not.toHaveBeenCalled()
  })
})

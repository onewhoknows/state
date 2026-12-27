// src/fe/arr/push.test.ts

import { describe, it, expect, vi } from 'vitest'
import { push } from './push.ts'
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

describe('push', () => {
  it('appends items and emits add deltas at each index', () => {
    const { state, emitSpy, persistWriteSpy } = makeState<string>([])
    push(state)('x', 'y')
    expect(state.items).toEqual(['x', 'y'])
    expect(emitSpy).toHaveBeenNthCalledWith(1, { kind: 'add', index: 0, item: 'x' })
    expect(emitSpy).toHaveBeenNthCalledWith(2, { kind: 'add', index: 1, item: 'y' })
    expect(persistWriteSpy).toHaveBeenCalledTimes(1)
  })

  it('is a no-op with no beArgs', () => {
    const { state, emitSpy, persistWriteSpy } = makeState<number>([])
    push(state)()
    expect(emitSpy).not.toHaveBeenCalled()
    expect(persistWriteSpy).not.toHaveBeenCalled()
  })

  it('appends at the current end index', () => {
    const { state, emitSpy } = makeState<number>([1, 2])
    push(state)(3)
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'add', index: 2, item: 3 })
  })
})

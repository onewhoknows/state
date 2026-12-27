// src/fe/arr/moveUp.test.ts

import { describe, it, expect, vi } from 'vitest'
import { moveUp } from './moveUp.ts'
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

describe('moveUp', () => {
  it('moves item up by 1 by default', () => {
    const { state, emitSpy } = makeState(['a', 'b', 'c'])
    moveUp(state)(2)
    expect(state.items).toEqual(['a', 'c', 'b'])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'move', from: 2, to: 1 })
  })

  it('moves item up by N', () => {
    const { state, emitSpy } = makeState(['a', 'b', 'c', 'd'])
    moveUp(state)(3, 2)
    expect(state.items).toEqual(['a', 'd', 'b', 'c'])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'move', from: 3, to: 1 })
  })

  it('is a no-op when at index 0 (bounds clamp → from === to)', () => {
    const { state, emitSpy } = makeState(['a', 'b'])
    moveUp(state)(0)
    expect(state.items).toEqual(['a', 'b'])
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('clamps to index 0 when moving up more than available', () => {
    const { state, emitSpy } = makeState(['a', 'b', 'c', 'd'])
    moveUp(state)(3, 10)
    expect(state.items).toEqual(['d', 'a', 'b', 'c'])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'move', from: 3, to: 0 })
  })

  it('accepts an object with __index (EachItemAccessor)', () => {
    const { state } = makeState(['a', 'b', 'c'])
    moveUp(state)({ __index: 2 })
    expect(state.items).toEqual(['a', 'c', 'b'])
  })

  it('clamps __index subject to 0', () => {
    const { state, emitSpy } = makeState(['a', 'b'])
    moveUp(state)({ __index: 0 })
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('accepts object with __index + by', () => {
    const { state } = makeState(['a', 'b', 'c', 'd'])
    moveUp(state)({ __index: 3 }, 3)
    expect(state.items).toEqual(['d', 'a', 'b', 'c'])
  })

  it('is a no-op for out-of-bounds index (negative)', () => {
    const { state, emitSpy } = makeState(['a', 'b'])
    moveUp(state)(-1)
    expect(emitSpy).not.toHaveBeenCalled()
    expect(state.items).toEqual(['a', 'b'])
  })

  it('is a no-op for out-of-bounds index (too high)', () => {
    const { state, emitSpy } = makeState(['a', 'b'])
    moveUp(state)(5)
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('is a no-op for empty list', () => {
    const { state, emitSpy } = makeState<string>([])
    moveUp(state)(0)
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('is a no-op when by is 0', () => {
    const { state, emitSpy } = makeState(['a', 'b'])
    moveUp(state)(1, 0)
    expect(emitSpy).not.toHaveBeenCalled()
    expect(state.items).toEqual(['a', 'b'])
  })
})

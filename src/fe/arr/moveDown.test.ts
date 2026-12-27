// src/fe/arr/moveDown.test.ts

import { describe, it, expect, vi } from 'vitest'
import { moveDown } from './moveDown.ts'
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

describe('moveDown', () => {
  it('moves item down by 1 by default', () => {
    const { state, emitSpy } = makeState(['a', 'b', 'c'])
    moveDown(state)(0)
    expect(state.items).toEqual(['b', 'a', 'c'])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'move', from: 0, to: 1 })
  })

  it('moves item down by N', () => {
    const { state, emitSpy } = makeState(['a', 'b', 'c', 'd'])
    moveDown(state)(0, 2)
    expect(state.items).toEqual(['b', 'c', 'a', 'd'])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'move', from: 0, to: 2 })
  })

  it('is a no-op when at last index (bounds clamp → from === to)', () => {
    const { state, emitSpy } = makeState(['a', 'b'])
    moveDown(state)(1)
    expect(state.items).toEqual(['a', 'b'])
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('clamps to last index when moving down more than available', () => {
    const { state, emitSpy } = makeState(['a', 'b', 'c', 'd'])
    moveDown(state)(0, 10)
    expect(state.items).toEqual(['b', 'c', 'd', 'a'])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'move', from: 0, to: 3 })
  })

  it('accepts an object with __index (EachItemAccessor)', () => {
    const { state } = makeState(['a', 'b', 'c'])
    moveDown(state)({ __index: 0 })
    expect(state.items).toEqual(['b', 'a', 'c'])
  })

  it('clamps __index subject to last position', () => {
    const { state, emitSpy } = makeState(['a', 'b'])
    moveDown(state)({ __index: 1 })
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('accepts object with __index + by', () => {
    const { state } = makeState(['a', 'b', 'c', 'd'])
    moveDown(state)({ __index: 0 }, 3)
    expect(state.items).toEqual(['b', 'c', 'd', 'a'])
  })

  it('is a no-op for out-of-bounds index (negative)', () => {
    const { state, emitSpy } = makeState(['a', 'b'])
    moveDown(state)(-1)
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('is a no-op for out-of-bounds index (too high)', () => {
    const { state, emitSpy } = makeState(['a', 'b'])
    moveDown(state)(5)
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('is a no-op for empty list', () => {
    const { state, emitSpy } = makeState<string>([])
    moveDown(state)(0)
    expect(emitSpy).not.toHaveBeenCalled()
  })

  it('is a no-op when by is 0', () => {
    const { state, emitSpy } = makeState(['a', 'b'])
    moveDown(state)(0, 0)
    expect(emitSpy).not.toHaveBeenCalled()
    expect(state.items).toEqual(['a', 'b'])
  })
})

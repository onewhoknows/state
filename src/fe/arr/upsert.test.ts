// src/fe/arr/upsert.test.ts

import { describe, it, expect, vi } from 'vitest'
import { upsert } from './upsert.ts'
import type { ArrState, ArrayDelta } from '../../types.ts'

type Item = { id: string; v: number }

function makeState(items: Item[] = []) {
  const emitSpy = vi.fn<(delta: ArrayDelta<Item>) => void>()
  const persistWriteSpy = vi.fn<() => void>()
  const state: ArrState<Item> = {
    items: [...items],
    listSubscribers: new Set(),
    deltaSubscribers: new Set(),
    persistWrite: persistWriteSpy,
    emit: emitSpy,
    signalRef: { current: undefined },
  }
  return { state, emitSpy, persistWriteSpy }
}

describe('upsert', () => {
  it('appends when no item with key exists', () => {
    const { state, emitSpy } = makeState([{ id: 'a', v: 1 }])
    upsert(state)((i) => i.id, { id: 'b', v: 2 })
    expect(state.items).toEqual([{ id: 'a', v: 1 }, { id: 'b', v: 2 }])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'add', index: 1, item: { id: 'b', v: 2 } })
  })

  it('updates in place when key matches', () => {
    const { state, emitSpy } = makeState([{ id: 'a', v: 1 }, { id: 'b', v: 2 }])
    upsert(state)((i) => i.id, { id: 'a', v: 99 })
    expect(state.items).toEqual([{ id: 'a', v: 99 }, { id: 'b', v: 2 }])
    expect(emitSpy).toHaveBeenCalledWith({ kind: 'update', index: 0, item: { id: 'a', v: 99 } })
  })

  it('no-op when item is the same reference', () => {
    const item = { id: 'a', v: 1 }
    const { state, emitSpy } = makeState([item])
    upsert(state)((i) => i.id, item)
    expect(emitSpy).not.toHaveBeenCalled()
  })
})

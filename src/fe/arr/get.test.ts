// src/fe/arr/get.test.ts

import { describe, it, expect } from 'vitest'
import { get } from './get.ts'
import type { ArrState, ArraySignal } from '../../types.ts'

function makeState<T>(items: T[] = [], signalRef: ArrState<T>['signalRef'] = { current: undefined }): ArrState<T> {
  return {
    items,
    listSubscribers: new Set(),
    deltaSubscribers: new Set(),
    persistWrite: () => { },
    emit: () => { },
    signalRef,
  }
}

describe('get', () => {
  it('returns items array', () => {
    expect(get(makeState([1, 2, 3]))()).toEqual([1, 2, 3])
  })

  it('returns the same reference (live)', () => {
    const state = makeState([1, 2])
    expect(get(state)()).toBe(state.items)
  })

  it('calls track when signalRef.current is set', () => {
    const fake = { __kind: 'array' } as unknown as ArraySignal<number>
    const state = makeState([1, 2], { current: fake })
    expect(get(state)()).toEqual([1, 2])
  })
})

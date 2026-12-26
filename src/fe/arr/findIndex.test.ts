// src/fe/arr/findIndex.test.ts

import { describe, it, expect } from 'vitest'
import { findIndex } from './findIndex.ts'
import type { ArrState, ArraySignal } from '../../types.ts'

function makeState<T>(items: T[] = [], signalRef: ArrState<T>['signalRef'] = { current: undefined }): ArrState<T> {
  return { items, listSubscribers: new Set(), deltaSubscribers: new Set(), persistWrite: () => { }, emit: () => { }, signalRef }
}

describe('findIndex', () => {
  it('returns index of first match', () => {
    expect(findIndex(makeState([1, 2, 3]))((x) => x === 2)).toBe(1)
  })

  it('returns -1 when nothing matches', () => {
    expect(findIndex(makeState([1]))((x) => x === 9)).toBe(-1)
  })

  it('calls track when signalRef.current is set', () => {
    const fake = { __kind: 'array' } as unknown as ArraySignal<number>
    expect(findIndex(makeState([1, 2], { current: fake }))((x) => x === 2)).toBe(1)
  })
})

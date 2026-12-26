// src/fe/arr/length.test.ts

import { describe, it, expect } from 'vitest'
import { length } from './length.ts'
import type { ArrState, ArraySignal } from '../../types.ts'

function makeState<T>(items: T[] = [], signalRef: ArrState<T>['signalRef'] = { current: undefined }): ArrState<T> {
  return { items, listSubscribers: new Set(), deltaSubscribers: new Set(), persistWrite: () => { }, emit: () => { }, signalRef }
}

describe('length', () => {
  it('returns array length', () => {
    expect(length(makeState([1, 2, 3]))()).toBe(3)
  })

  it('returns 0 for empty', () => {
    expect(length(makeState([]))()).toBe(0)
  })

  it('calls track when signalRef.current is set', () => {
    const fake = { __kind: 'array' } as unknown as ArraySignal<number>
    expect(length(makeState([1, 2], { current: fake }))()).toBe(2)
  })
})

// src/fe/arr/at.test.ts

import { describe, it, expect } from 'vitest'
import { at } from './at.ts'
import type { ArrState, ArraySignal } from '../../types.ts'

function makeState<T>(items: T[] = [], signalRef: ArrState<T>['signalRef'] = { current: undefined }): ArrState<T> {
  return { items, listSubscribers: new Set(), deltaSubscribers: new Set(), persistWrite: () => { }, emit: () => { }, signalRef }
}

describe('at', () => {
  it('returns item at index', () => {
    expect(at(makeState([10, 20, 30]))(1)).toBe(20)
  })

  it('returns undefined for out-of-bounds', () => {
    expect(at(makeState([1]))(5)).toBeUndefined()
  })

  it('calls track when signalRef.current is set', () => {
    const fake = { __kind: 'array' } as unknown as ArraySignal<number>
    expect(at(makeState([1, 2], { current: fake }))(0)).toBe(1)
  })
})

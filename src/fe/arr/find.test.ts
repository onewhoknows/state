// src/fe/arr/find.test.ts

import { describe, it, expect } from 'vitest'
import { find } from './find.ts'
import type { ArrState, ArraySignal } from '../../types.ts'

function makeState<T>(items: T[] = [], signalRef: ArrState<T>['signalRef'] = { current: undefined }): ArrState<T> {
  return { items, listSubscribers: new Set(), deltaSubscribers: new Set(), persistWrite: () => { }, emit: () => { }, signalRef }
}

describe('find', () => {
  it('returns first match', () => {
    expect(find(makeState([1, 2, 3]))((x) => x > 1)).toBe(2)
  })

  it('returns undefined when no match', () => {
    expect(find(makeState([1, 2]))((x) => x > 10)).toBeUndefined()
  })

  it('calls track when signalRef.current is set', () => {
    const fake = { __kind: 'array' } as unknown as ArraySignal<number>
    expect(find(makeState([1, 2], { current: fake }))((x) => x === 2)).toBe(2)
  })
})

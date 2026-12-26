// src/fe/arr/untrack.test.ts

import { describe, it, expect } from 'vitest'
import { untrack } from './untrack.ts'
import type { ArrState } from '../../types.ts'

function makeState<T>(items: T[] = []): ArrState<T> {
  return { items, listSubscribers: new Set(), deltaSubscribers: new Set(), persistWrite: () => { }, emit: () => { }, signalRef: { current: undefined } }
}

describe('untrack', () => {
  it('returns the items array', () => {
    const state = makeState([1, 2])
    expect(untrack(state)()).toBe(state.items)
  })
})

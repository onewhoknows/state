// src/fe/subscribers/getDeltaSubscribers.test.ts

import { describe, it, expect } from 'vitest'
import { getDeltaSubscribers } from './getDeltaSubscribers.ts'
import { attachDeltaSubscribers } from './attachDeltaSubscribers.ts'
import { EMPTY_DELTA_SET } from './deltaSubscribersMap.ts'
import type { ArraySignal, ArrayDelta } from '../../types.ts'

describe('getDeltaSubscribers', () => {
  it('returns attached set', () => {
    const fake = { __kind: 'array' } as unknown as ArraySignal<number>
    const set = new Set<(delta: ArrayDelta<number>) => void>()
    attachDeltaSubscribers(fake, set)
    expect(getDeltaSubscribers(fake)).toBe(set)
  })

  it('returns EMPTY_DELTA_SET for unattached array signal', () => {
    const fake = { __kind: 'array' } as unknown as ArraySignal<number>
    expect(getDeltaSubscribers(fake)).toBe(EMPTY_DELTA_SET)
  })
})

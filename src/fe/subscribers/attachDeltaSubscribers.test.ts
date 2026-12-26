// src/fe/subscribers/attachDeltaSubscribers.test.ts

import { describe, it, expect } from 'vitest'
import { attachDeltaSubscribers } from './attachDeltaSubscribers.ts'
import { getDeltaSubscribers } from './getDeltaSubscribers.ts'
import type { ArraySignal, ArrayDelta } from '../../types.ts'

describe('attachDeltaSubscribers', () => {
  it('attaches a delta subscriber set to the array signal', () => {
    const fake = { __kind: 'array' } as unknown as ArraySignal<number>
    const set = new Set<(delta: ArrayDelta<number>) => void>()
    attachDeltaSubscribers(fake, set)
    expect(getDeltaSubscribers(fake)).toBe(set)
  })
})

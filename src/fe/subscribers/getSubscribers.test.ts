// src/fe/subscribers/getSubscribers.test.ts

import { describe, it, expect } from 'vitest'
import { getSubscribers } from './getSubscribers.ts'
import { attachSubscribers } from './attachSubscribers.ts'
import { EMPTY_SET } from './subscribersMap.ts'
import type { Source } from '../../types.ts'

describe('getSubscribers', () => {
  it('returns attached set', () => {
    const fake = { __kind: 'signal' } as unknown as Source
    const set = new Set<(v: any) => void>()
    attachSubscribers(fake, set)
    expect(getSubscribers(fake)).toBe(set)
  })

  it('returns EMPTY_SET for unattached source', () => {
    const fake = { __kind: 'signal' } as unknown as Source
    expect(getSubscribers(fake)).toBe(EMPTY_SET)
  })
})

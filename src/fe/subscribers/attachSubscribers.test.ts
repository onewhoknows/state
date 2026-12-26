// src/fe/subscribers/attachSubscribers.test.ts

import { describe, it, expect } from 'vitest'
import { attachSubscribers } from './attachSubscribers.ts'
import { getSubscribers } from './getSubscribers.ts'
import type { Source } from '../../types.ts'

describe('attachSubscribers', () => {
  it('attaches a subscriber set to the source', () => {
    const fake = { __kind: 'signal' } as unknown as Source
    const set = new Set<(v: any) => void>()
    attachSubscribers(fake, set)
    expect(getSubscribers(fake)).toBe(set)
  })
})

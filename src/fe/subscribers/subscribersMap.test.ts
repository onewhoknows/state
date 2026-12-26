// src/fe/subscribers/subscribersMap.test.ts

import { describe, it, expect } from 'vitest'
import { SUBSCRIBERS, EMPTY_SET } from './subscribersMap.ts'

describe('subscribersMap', () => {
  it('exports SUBSCRIBERS as a WeakMap', () => {
    expect(SUBSCRIBERS).toBeInstanceOf(WeakMap)
  })

  it('exports EMPTY_SET as an empty Set', () => {
    expect(EMPTY_SET).toBeInstanceOf(Set)
    expect(EMPTY_SET.size).toBe(0)
  })
})

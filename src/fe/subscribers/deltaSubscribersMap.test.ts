// src/fe/subscribers/deltaSubscribersMap.test.ts

import { describe, it, expect } from 'vitest'
import { DELTA_SUBSCRIBERS, EMPTY_DELTA_SET } from './deltaSubscribersMap.ts'

describe('deltaSubscribersMap', () => {
  it('exports DELTA_SUBSCRIBERS as a WeakMap', () => {
    expect(DELTA_SUBSCRIBERS).toBeInstanceOf(WeakMap)
  })

  it('exports EMPTY_DELTA_SET as an empty Set', () => {
    expect(EMPTY_DELTA_SET).toBeInstanceOf(Set)
    expect(EMPTY_DELTA_SET.size).toBe(0)
  })
})

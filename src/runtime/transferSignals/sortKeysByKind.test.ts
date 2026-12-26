// src/runtime/transferSignals/sortKeysByKind.test.ts

import { describe, it, expect } from 'vitest'
import { sortKeysByKind } from './sortKeysByKind.ts'

describe('sortKeysByKind', () => {
  it('sorts signals before computeds before arrays before actions', () => {
    const proxy = {
      act: { __kind: 'action' },
      arr: { __kind: 'array' },
      comp: { __kind: 'computed' },
      sig: { __kind: 'signal' },
    }
    expect(sortKeysByKind(['act', 'arr', 'comp', 'sig'], proxy)).toEqual(['sig', 'comp', 'arr', 'act'])
  })

  it('groups unknown kinds at the end', () => {
    const proxy = { unknown: { __kind: 'weird' }, sig: { __kind: 'signal' } }
    expect(sortKeysByKind(['unknown', 'sig'], proxy)).toEqual(['sig', 'unknown'])
  })

  it('handles missing kind (undefined)', () => {
    const proxy = { bare: {}, sig: { __kind: 'signal' } }
    expect(sortKeysByKind(['bare', 'sig'], proxy)).toEqual(['sig', 'bare'])
  })

  it('does not mutate the input array', () => {
    const proxy = { sig: { __kind: 'signal' }, arr: { __kind: 'array' } }
    const keys = ['arr', 'sig']
    const result = sortKeysByKind(keys, proxy)
    expect(keys).toEqual(['arr', 'sig']) // unchanged
    expect(result).toEqual(['sig', 'arr'])
  })
})

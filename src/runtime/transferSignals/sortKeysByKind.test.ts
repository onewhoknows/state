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

  it('sorts objects at the same priority as signals (both position 0)', () => {
    const proxy = {
      obj: { __kind: 'object' },
      comp: { __kind: 'computed' },
      sig: { __kind: 'signal' },
    }
    expect(sortKeysByKind(['obj', 'comp', 'sig'], proxy)).toEqual(['obj', 'sig', 'comp'])
  })

  it('sorts objects before arrays', () => {
    const proxy = {
      arr: { __kind: 'array' },
      obj: { __kind: 'object' },
    }
    expect(sortKeysByKind(['arr', 'obj'], proxy)).toEqual(['obj', 'arr'])
  })

  it('preserves relative input order between object and signal (equal priority)', () => {
    // Both kinds are order 0 — sort must be stable (Array.sort is stable in
    // V8 / per spec since ES2019). Verify both orderings preserve input order.
    const proxy = {
      sig: { __kind: 'signal' },
      obj: { __kind: 'object' },
    }
    expect(sortKeysByKind(['sig', 'obj'], proxy)).toEqual(['sig', 'obj'])
    expect(sortKeysByKind(['obj', 'sig'], proxy)).toEqual(['obj', 'sig'])
  })
})

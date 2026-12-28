// @vitest-environment jsdom
// src/runtime/wire/wireEach/reconcileEachItems/checkOrderChanged.test.ts

import { describe, it, expect } from 'vitest'
import { checkOrderChanged } from './checkOrderChanged.ts'
import type { EachState, EachRecord } from '../../../eachState.ts'

function freshState(
  keys: string[],
  childrenOrder?: string[],
): EachState {
  const records = new Map<string, EachRecord>()
  for (const k of keys) {
    records.set(k, {
      item: { id: k },
      index: 0,
      elements: [document.createElement('div')],
      bindings: [],
    })
  }
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records,
    childrenOrder,
  }
}

describe('checkOrderChanged — records fallback (signal path)', () => {
  it('returns false when order matches exactly', () => {
    const state = freshState(['a', 'b', 'c'])
    expect(checkOrderChanged(state, [{ id: 'a' }, { id: 'b' }, { id: 'c' }])).toBe(false)
  })

  it('returns true when length differs', () => {
    const state = freshState(['a'])
    expect(checkOrderChanged(state, [{ id: 'a' }, { id: 'b' }])).toBe(true)
  })

  it('returns true when order differs (same length)', () => {
    const state = freshState(['a', 'b'])
    expect(checkOrderChanged(state, [{ id: 'b' }, { id: 'a' }])).toBe(true)
  })

  it('returns true when a key at an index differs', () => {
    const state = freshState(['a', 'b'])
    expect(checkOrderChanged(state, [{ id: 'a' }, { id: 'x' }])).toBe(true)
  })

  it('returns false for empty state and empty list', () => {
    const state = freshState([])
    expect(checkOrderChanged(state, [])).toBe(false)
  })

  it('returns true when records is empty but newList has items', () => {
    const state = freshState([])
    expect(checkOrderChanged(state, [{ id: 'a' }])).toBe(true)
  })

  it('returns true when records has items but newList is empty', () => {
    const state = freshState(['a'])
    expect(checkOrderChanged(state, [])).toBe(true)
  })

  it('uses records insertion order as the baseline (signal path)', () => {
    // records built with keys ['c', 'a', 'b'] — insertion order is the
    // fallback source of truth when childrenOrder is undefined
    const state = freshState(['c', 'a', 'b'])
    expect(checkOrderChanged(state, [{ id: 'c' }, { id: 'a' }, { id: 'b' }])).toBe(false)
    expect(checkOrderChanged(state, [{ id: 'a' }, { id: 'b' }, { id: 'c' }])).toBe(true)
  })
})

describe('checkOrderChanged — childrenOrder (array path)', () => {
  it('uses childrenOrder when present (ignores records key order)', () => {
    // records keys: ['a', 'b', 'c'] — but childrenOrder is ['c', 'b', 'a']
    // The function should trust childrenOrder, not records
    const state = freshState(['a', 'b', 'c'], ['c', 'b', 'a'])

    expect(checkOrderChanged(state, [{ id: 'c' }, { id: 'b' }, { id: 'a' }])).toBe(false)
    expect(checkOrderChanged(state, [{ id: 'a' }, { id: 'b' }, { id: 'c' }])).toBe(true)
  })

  it('returns true when childrenOrder length differs', () => {
    const state = freshState(['a'], ['a', 'b'])
    expect(checkOrderChanged(state, [{ id: 'a' }])).toBe(true)
  })

  it('returns true when a key at an index differs in childrenOrder', () => {
    const state = freshState(['a', 'b'], ['a', 'x'])
    expect(checkOrderChanged(state, [{ id: 'a' }, { id: 'b' }])).toBe(true)
  })

  it('handles empty childrenOrder and empty list', () => {
    const state = freshState([], [])
    expect(checkOrderChanged(state, [])).toBe(false)
  })
})

// @vitest-environment jsdom

// src/runtime/wire/wireEach/reconcileEachItems/checkOrderChanged.test.ts

import { describe, it, expect } from 'vitest'
import { checkOrderChanged } from './checkOrderChanged.ts'
import type { EachState } from '../../../eachState.ts'

function freshState(keys: string[]): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    feEachItems: new Map(keys.map((k) => [k, [document.createElement('div')]])),
    bindings: new Map(),
    lastItems: new Map(),
  }
}

describe('checkOrderChanged', () => {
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
})

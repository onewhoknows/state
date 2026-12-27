// src/runtime/wire/wireEach/primeEachStateFromList.test.ts

import { describe, it, expect } from 'vitest'
import { primeEachStateFromList } from './primeEachStateFromList.ts'
import type { EachState } from '../../eachState.ts'

function freshState(): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    children: new Map(),
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
    indexByKey: new Map(),
  }
}

describe('primeEachStateFromList', () => {
  it('populates lastItems, itemsByKey, and indexByKey from the list', () => {
    const state = freshState()
    const items = [
      { id: 'a', name: 'Alice' },
      { id: 'b', name: 'Bob' },
    ]

    primeEachStateFromList(state, items)

    expect(state.lastItems.get('a')).toEqual({ id: 'a', name: 'Alice' })
    expect(state.lastItems.get('b')).toEqual({ id: 'b', name: 'Bob' })
    expect(state.itemsByKey!.get('a')).toEqual({ id: 'a', name: 'Alice' })
    expect(state.itemsByKey!.get('b')).toEqual({ id: 'b', name: 'Bob' })
    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
  })

  it('preserves item references (no copies)', () => {
    const state = freshState()
    const itemA = { id: 'a', name: 'Alice' }

    primeEachStateFromList(state, [itemA])

    expect(state.lastItems.get('a')).toBe(itemA)
    expect(state.itemsByKey!.get('a')).toBe(itemA)
  })

  it('handles numeric key fields', () => {
    const state = freshState()
    const items = [{ id: 1 as unknown as string }, { id: 2 as unknown as string }]

    primeEachStateFromList(state, items)

    expect(state.lastItems.get('1')).toEqual({ id: 1 })
    expect(state.itemsByKey!.get('2')).toEqual({ id: 2 })
    expect(state.indexByKey!.get('1')).toBe(0)
    expect(state.indexByKey!.get('2')).toBe(1)
  })

  it('handles empty list', () => {
    const state = freshState()
    primeEachStateFromList(state, [])

    expect(state.lastItems.size).toBe(0)
    expect(state.itemsByKey!.size).toBe(0)
    expect(state.indexByKey!.size).toBe(0)
  })

  it('uses the current keyField from state', () => {
    const state = freshState()
    state.keyField = 'code'
    const items = [
      { code: 'x', value: 1 },
      { code: 'y', value: 2 },
    ]

    primeEachStateFromList(state, items)

    expect(state.lastItems.get('x')).toEqual({ code: 'x', value: 1 })
    expect(state.itemsByKey!.get('y')).toEqual({ code: 'y', value: 2 })
    expect(state.indexByKey!.get('x')).toBe(0)
    expect(state.indexByKey!.get('y')).toBe(1)
  })

  it('overwrites existing entries when called twice', () => {
    const state = freshState()
    const itemA1 = { id: 'a', name: 'Old' }
    const itemA2 = { id: 'a', name: 'New' }

    primeEachStateFromList(state, [itemA1])
    primeEachStateFromList(state, [itemA2])

    expect(state.lastItems.get('a')).toBe(itemA2)
    expect(state.itemsByKey!.get('a')).toBe(itemA2)
    expect(state.indexByKey!.get('a')).toBe(0)
  })

  it('indexByKey reflects the initial list positions for a longer list', () => {
    const state = freshState()
    const items = [
      { id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'e' },
    ]

    primeEachStateFromList(state, items)

    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
    expect(state.indexByKey!.get('c')).toBe(2)
    expect(state.indexByKey!.get('d')).toBe(3)
    expect(state.indexByKey!.get('e')).toBe(4)
  })
})

// @vitest-environment jsdom

// src/runtime/wire/wireEach/primeEachStateFromList.test.ts

import { vi } from 'vitest'
import { describe, it, expect } from 'vitest'
import type { EachState } from '../../eachState.ts'
import { primeEachStateFromList } from './primeEachStateFromList.ts'

function freshState(order?: string[]): EachState {
  const records = new Map()
  if (order) {
    order.forEach((k, i) => {
      records.set(k, { item: undefined, index: -1, elements: [], bindings: [] })
    })
  }
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records,
  }
}

describe('primeEachStateFromList', () => {
  it('populates record.item and record.index from the list', () => {
    const state = freshState(['a', 'b'])
    const items = [
      { id: 'a', name: 'Alice' },
      { id: 'b', name: 'Bob' },
    ]

    primeEachStateFromList(state, items)

    expect(state.records.get('a')!.item).toEqual({ id: 'a', name: 'Alice' })
    expect(state.records.get('b')!.item).toEqual({ id: 'b', name: 'Bob' })
    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
  })

  it('preserves item references (no copies)', () => {
    const state = freshState(['a'])
    const itemA = { id: 'a', name: 'Alice' }

    primeEachStateFromList(state, [itemA])

    expect(state.records.get('a')!.item).toBe(itemA)
  })

  it('handles numeric key fields', () => {
    const state = freshState(['1', '2'])
    const items = [{ id: 1 as unknown as string }, { id: 2 as unknown as string }]

    primeEachStateFromList(state, items)

    expect(state.records.get('1')!.item).toEqual({ id: 1 })
    expect(state.records.get('2')!.item).toEqual({ id: 2 })
    expect(state.records.get('1')!.index).toBe(0)
    expect(state.records.get('2')!.index).toBe(1)
  })

  it('handles an empty list', () => {
    const state = freshState()
    primeEachStateFromList(state, [])

    expect(state.records.size).toBe(0)
  })

  it('uses the current keyField from state', () => {
    const state = freshState(['x', 'y'])
    state.keyField = 'code'
    const items = [
      { code: 'x', value: 1 },
      { code: 'y', value: 2 },
    ]

    primeEachStateFromList(state, items)

    expect(state.records.get('x')!.item).toEqual({ code: 'x', value: 1 })
    expect(state.records.get('y')!.item).toEqual({ code: 'y', value: 2 })
  })

  it('overwrites existing entries when called twice', () => {
    const state = freshState(['a'])
    const itemA1 = { id: 'a', name: 'Old' }
    const itemA2 = { id: 'a', name: 'New' }

    primeEachStateFromList(state, [itemA1])
    primeEachStateFromList(state, [itemA2])

    expect(state.records.get('a')!.item).toBe(itemA2)
    expect(state.records.get('a')!.index).toBe(0)
  })

  it('skips items without a matching record (hydration mismatch)', () => {
    // No records pre-built — prime is a no-op for unknown keys.
    // Reconcile's addNew/removeOrphans settle the mismatch.
    const state = freshState()
    const items = [{ id: 'a', name: 'Alice' }]

    expect(() => primeEachStateFromList(state, items)).not.toThrow()
    expect(state.records.size).toBe(0)
  })

  it('preserves record.elements and record.bindings while priming', () => {
    const state = freshState(['a'])
    const el = document.createElement('div')
    const apply = () => { }
    state.records.get('a')!.elements = [el]
    state.records.get('a')!.bindings = [{ field: 'name', apply }]

    primeEachStateFromList(state, [{ id: 'a', name: 'Alice' }])

    expect(state.records.get('a')!.elements).toEqual([el])
    expect(state.records.get('a')!.bindings).toEqual([{ field: 'name', apply }])
  })

  it('sets record.index to the list position for a 5-item list', () => {
    const state = freshState(['a', 'b', 'c', 'd', 'e'])
    const items = [
      { id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'e' },
    ]

    primeEachStateFromList(state, items)

    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
    expect(state.records.get('c')!.index).toBe(2)
    expect(state.records.get('d')!.index).toBe(3)
    expect(state.records.get('e')!.index).toBe(4)
  })
})

describe('primeEachStateFromList — binding apply', () => {
  it('applies a registered binding with the primed item value', () => {
    const state = freshState(['a'])
    const apply = vi.fn()
    state.records.get('a')!.bindings = [{ field: 'name', apply }]

    primeEachStateFromList(state, [{ id: 'a', name: 'Alice' }])

    expect(apply).toHaveBeenCalledTimes(1)
    expect(apply).toHaveBeenCalledWith('Alice')
  })

  it('applies multiple bindings on the same record', () => {
    const state = freshState(['a'])
    const applyName = vi.fn()
    const applySum = vi.fn()
    state.records.get('a')!.bindings = [
      { field: 'name', apply: applyName },
      { field: 'sum', apply: applySum },
    ]

    primeEachStateFromList(state, [{ id: 'a', name: 'Alice', sum: 5 }])

    expect(applyName).toHaveBeenCalledWith('Alice')
    expect(applySum).toHaveBeenCalledWith(5)
  })

  it('does not apply bindings for items without a matching record', () => {
    // Records map is empty — the loop body hits the `if (!record) continue`
    // branch before any binding.apply call.
    const state = freshState()
    const apply = vi.fn()
    // Can't wire this to the loop (no record to attach), but ensure no
    // throw when the loop encounters a missing record.
    expect(() => primeEachStateFromList(state, [{ id: 'missing', name: 'X' }])).not.toThrow()
  })

  it('does nothing when a record has no bindings', () => {
    const state = freshState(['a'])
    // bindings array is empty by default (freshState builds `bindings: []`)
    expect(() => primeEachStateFromList(state, [{ id: 'a', name: 'Alice' }])).not.toThrow()
    expect(state.records.get('a')!.item).toEqual({ id: 'a', name: 'Alice' })
  })

  it('applies bindings with undefined for a field missing on the item', () => {
    const state = freshState(['a'])
    const apply = vi.fn()
    state.records.get('a')!.bindings = [{ field: 'missing', apply }]

    primeEachStateFromList(state, [{ id: 'a', name: 'Alice' }])

    // The item has no 'missing' property — apply is called with undefined.
    expect(apply).toHaveBeenCalledWith(undefined)
  })

  it('applies bindings for every item in the list', () => {
    const state = freshState(['a', 'b', 'c'])
    const applyA = vi.fn()
    const applyB = vi.fn()
    const applyC = vi.fn()
    state.records.get('a')!.bindings = [{ field: 'name', apply: applyA }]
    state.records.get('b')!.bindings = [{ field: 'name', apply: applyB }]
    state.records.get('c')!.bindings = [{ field: 'name', apply: applyC }]

    primeEachStateFromList(state, [
      { id: 'a', name: 'Alice' },
      { id: 'b', name: 'Bob' },
      { id: 'c', name: 'Carol' },
    ])

    expect(applyA).toHaveBeenCalledWith('Alice')
    expect(applyB).toHaveBeenCalledWith('Bob')
    expect(applyC).toHaveBeenCalledWith('Carol')
  })
})

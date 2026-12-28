// @vitest-environment jsdom

// src/runtime/wire/wireEach/reconcileEachItems/scanAndUpdate.test.ts

import { describe, it, expect, vi } from 'vitest'
import { scanAndUpdate } from './scanAndUpdate.ts'
import type { EachState, EachRecord } from '../../../eachState.ts'

function freshState(order?: string[]): EachState {
  const records = new Map<string, EachRecord>()
  if (order) {
    order.forEach((k, i) => {
      records.set(k, {
        item: undefined,
        index: i,
        elements: [document.createElement('div')],
        bindings: [],
      })
    })
  }
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records,
  }
}

describe('scanAndUpdate', () => {
  it('applies bindings when item reference changed', () => {
    const apply = vi.fn()
    const state = freshState(['a'])
    state.records.get('a')!.item = { id: 'a', name: 'Alice' }
    state.records.get('a')!.bindings = [{ field: 'name', apply }]

    scanAndUpdate(state, [{ id: 'a', name: 'Alicia' }])

    expect(apply).toHaveBeenCalledWith('Alicia')
  })

  it('skips binding application when item reference is unchanged (Object.is)', () => {
    const apply = vi.fn()
    const item = { id: 'a', name: 'Alice' }
    const state = freshState(['a'])
    state.records.get('a')!.item = item
    state.records.get('a')!.bindings = [{ field: 'name', apply }]

    scanAndUpdate(state, [item])

    expect(apply).not.toHaveBeenCalled()
  })

  it('updates record.item to the new reference', () => {
    const state = freshState(['a'])
    state.records.get('a')!.item = { id: 'a', name: 'Alice' }

    scanAndUpdate(state, [{ id: 'a', name: 'new' }])

    expect(state.records.get('a')!.item).toEqual({ id: 'a', name: 'new' })
  })

  it('assigns new record.item by reference (no copy)', () => {
    const newItem = { id: 'a', name: 'New' }
    const state = freshState(['a'])
    state.records.get('a')!.item = { id: 'a', name: 'Old' }

    scanAndUpdate(state, [newItem])

    expect(state.records.get('a')!.item).toBe(newItem)
  })

  it('rebuilds record.index in newList order', () => {
    const state = freshState(['a', 'b'])
    state.records.get('a')!.item = { id: 'a' }
    state.records.get('b')!.item = { id: 'b' }

    scanAndUpdate(state, [{ id: 'b' }, { id: 'a' }])

    expect(state.records.get('b')!.index).toBe(0)
    expect(state.records.get('a')!.index).toBe(1)
  })

  it('creates stub records for new keys', () => {
    const state = freshState(['a'])
    const newItem = { id: 'b', name: 'Bob' }

    const result = scanAndUpdate(state, [{ id: 'a' }, newItem])

    expect(result.toAdd).toEqual([newItem])
    expect(state.records.has('b')).toBe(true)
    expect(state.records.get('b')!.item).toBe(newItem)
    expect(state.records.get('b')!.elements).toEqual([])
    expect(state.records.get('b')!.bindings).toEqual([])
  })

  it('assigns index to new stub records from their position in newList', () => {
    const state = freshState(['a'])
    state.records.get('a')!.item = { id: 'a' }

    scanAndUpdate(state, [{ id: 'a' }, { id: 'b' }, { id: 'c' }])

    expect(state.records.get('b')!.index).toBe(1)
    expect(state.records.get('c')!.index).toBe(2)
  })
})

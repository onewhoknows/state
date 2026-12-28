// @vitest-environment jsdom

// src/runtime/wire/wireEach/updateOneEachItem.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { updateOneEachItem } from './updateOneEachItem.ts'
import type { EachState, EachRecord } from '../../eachState.ts'

function freshState(): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records: new Map(),
    childrenOrder: [],
  }
}

function rec(item: unknown, bindings: EachRecord['bindings'] = [], index = 0): EachRecord {
  return { item, index, elements: [], bindings }
}

describe('updateOneEachItem', () => {
  it('applies bindings when item reference changed', () => {
    const apply1 = vi.fn()
    const apply2 = vi.fn()
    const state = freshState()
    state.records.set('a', rec(
      { id: 'a', name: 'Alice', count: 1 },
      [
        { field: 'name', apply: apply1 },
        { field: 'count', apply: apply2 },
      ],
    ))

    updateOneEachItem(state, 'a', { id: 'a', name: 'Alicia', count: 2 })

    expect(apply1).toHaveBeenCalledWith('Alicia')
    expect(apply2).toHaveBeenCalledWith(2)
  })

  it('skips when item reference is unchanged (Object.is)', () => {
    const apply = vi.fn()
    const item = { id: 'a', name: 'Alice' }
    const state = freshState()
    state.records.set('a', rec(item, [{ field: 'name', apply }]))

    updateOneEachItem(state, 'a', item)

    expect(apply).not.toHaveBeenCalled()
  })

  it('updates record.item to the new reference', () => {
    const state = freshState()
    state.records.set('a', rec({ id: 'a', name: 'Alice' }))
    const newItem = { id: 'a', name: 'Alicia' }

    updateOneEachItem(state, 'a', newItem)

    expect(state.records.get('a')!.item).toBe(newItem)
  })

  it('preserves record.index and record.elements through the update', () => {
    const fakeEl = { tagName: 'DIV' } as unknown as Element
    const state = freshState()
    state.records.set('a', {
      item: { id: 'a' },
      index: 5,
      elements: [fakeEl],
      bindings: [],
    })
    const newItem = { id: 'a', name: 'New' }

    updateOneEachItem(state, 'a', newItem)

    expect(state.records.get('a')!.index).toBe(5)
    expect(state.records.get('a')!.elements).toEqual([fakeEl])
  })

  it('preserves bindings after update', () => {
    const apply = vi.fn()
    const state = freshState()
    state.records.set('a', rec({ id: 'a', name: 'Old' }, [{ field: 'name', apply }]))

    updateOneEachItem(state, 'a', { id: 'a', name: 'New' })

    expect(state.records.get('a')!.bindings).toEqual([{ field: 'name', apply }])
  })

  it('is a no-op when record does not exist', () => {
    const state = freshState()

    expect(() => updateOneEachItem(state, 'missing', { id: 'missing' })).not.toThrow()
    expect(state.records.size).toBe(0)
  })

  it('applies no bindings when the record has none', () => {
    const state = freshState()
    state.records.set('a', rec({ id: 'a' }))

    expect(() => updateOneEachItem(state, 'a', { id: 'a', name: 'New' })).not.toThrow()
    expect(state.records.get('a')!.item).toEqual({ id: 'a', name: 'New' })
  })

  it('handles multiple bindings on the same field (both run)', () => {
    const apply1 = vi.fn()
    const apply2 = vi.fn()
    const state = freshState()
    state.records.set('a', rec(
      { id: 'a', name: 'Alice' },
      [
        { field: 'name', apply: apply1 },
        { field: 'name', apply: apply2 },
      ],
    ))

    updateOneEachItem(state, 'a', { id: 'a', name: 'Alicia' })

    expect(apply1).toHaveBeenCalledWith('Alicia')
    expect(apply2).toHaveBeenCalledWith('Alicia')
  })
})

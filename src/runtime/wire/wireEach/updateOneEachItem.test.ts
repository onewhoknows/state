// src/runtime/wire/wireEach/updateOneEachItem.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { updateOneEachItem } from './updateOneEachItem.ts'
import type { EachState } from '../../eachState.ts'

function freshState(): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    feEachItems: new Map(),
    feEachItemOrder: [],
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
  }
}

describe('updateOneEachItem', () => {
  it('applies bindings when item reference changed', () => {
    const apply1 = vi.fn()
    const apply2 = vi.fn()
    const state = freshState()
    state.bindings.set('a', [
      { field: 'name', apply: apply1 },
      { field: 'count', apply: apply2 },
    ])
    state.lastItems.set('a', { id: 'a', name: 'Alice', count: 1 })

    updateOneEachItem(state, 'a', { id: 'a', name: 'Alicia', count: 2 })

    expect(apply1).toHaveBeenCalledWith('Alicia')
    expect(apply2).toHaveBeenCalledWith(2)
  })

  it('skips when item reference is unchanged (Object.is)', () => {
    const apply = vi.fn()
    const item = { id: 'a', name: 'Alice' }
    const state = freshState()
    state.bindings.set('a', [{ field: 'name', apply }])
    state.lastItems.set('a', item)

    updateOneEachItem(state, 'a', item)

    expect(apply).not.toHaveBeenCalled()
  })

  it('updates lastItems and itemsByKey', () => {
    const state = freshState()
    state.lastItems.set('a', { id: 'a', name: 'Alice' })
    const newItem = { id: 'a', name: 'Alicia' }

    updateOneEachItem(state, 'a', newItem)

    expect(state.lastItems.get('a')).toBe(newItem)
    expect(state.itemsByKey!.get('a')).toBe(newItem)
  })
})

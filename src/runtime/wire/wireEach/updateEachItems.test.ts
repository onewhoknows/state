// src/runtime/wire/wireEach/updateEachItems.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { updateEachItems } from './updateEachItems.ts'
import type { EachState } from '../../eachState.ts'

function freshState(): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    rows: new Map(),
    bindings: new Map(),
    lastItems: new Map(),
  }
}

describe('updateEachItems — bindings', () => {
  it('applies bindings when item reference changed', () => {
    const apply1 = vi.fn()
    const apply2 = vi.fn()

    const state = freshState()
    state.bindings.set('a', [
      { field: 'name', apply: apply1 },
      { field: 'count', apply: apply2 },
    ])
    state.lastItems.set('a', { id: 'a', name: 'Alice', count: 1 })

    const newItem = { id: 'a', name: 'Alicia', count: 2 }
    updateEachItems(state, [newItem])

    expect(apply1).toHaveBeenCalledWith('Alicia')
    expect(apply2).toHaveBeenCalledWith(2)
  })

  it('skips when item reference is unchanged (Object.is)', () => {
    const apply = vi.fn()
    const item = { id: 'a', name: 'Alice' }

    const state = freshState()
    state.bindings.set('a', [{ field: 'name', apply }])
    state.lastItems.set('a', item)

    updateEachItems(state, [item])

    expect(apply).not.toHaveBeenCalled()
  })

  it('updates lastItems for keys that changed', () => {
    const state = freshState()
    state.lastItems.set('a', { id: 'a', name: 'Alice' })

    const newItem = { id: 'a', name: 'Alicia' }
    updateEachItems(state, [newItem])

    expect(state.lastItems.get('a')).toBe(newItem)
  })

  it('does not update lastItems when item reference unchanged', () => {
    const item = { id: 'a', name: 'Alice' }
    const state = freshState()
    state.lastItems.set('a', item)

    updateEachItems(state, [item])

    // Same reference — still present
    expect(state.lastItems.get('a')).toBe(item)
  })

  it('handles keys with no registered bindings (updates lastItems)', () => {
    const state = freshState()
    state.lastItems.set('a', { id: 'a', name: 'Alice' })

    const newItem = { id: 'a', name: 'Alicia' }
    expect(() => updateEachItems(state, [newItem])).not.toThrow()
    expect(state.lastItems.get('a')).toBe(newItem)
  })

  it('handles empty bindings array for a key', () => {
    const state = freshState()
    state.bindings.set('a', [])
    state.lastItems.set('a', { id: 'a', name: 'Alice' })

    const newItem = { id: 'a', name: 'Alicia' }
    expect(() => updateEachItems(state, [newItem])).not.toThrow()
    expect(state.lastItems.get('a')).toBe(newItem)
  })

  it('handles new item that was never seen (no lastItems entry)', () => {
    const apply = vi.fn()
    const state = freshState()
    state.bindings.set('a', [{ field: 'name', apply }])

    updateEachItems(state, [{ id: 'a', name: 'Alice' }])

    expect(apply).toHaveBeenCalledWith('Alice')
    expect(state.lastItems.get('a')).toEqual({ id: 'a', name: 'Alice' })
  })
})

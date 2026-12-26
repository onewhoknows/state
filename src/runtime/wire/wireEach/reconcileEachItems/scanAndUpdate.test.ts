// @vitest-environment jsdom

// src/runtime/wire/wireEach/reconcileEachItems/scanAndUpdate.test.ts

import { describe, it, expect, vi } from 'vitest'
import { scanAndUpdate } from './scanAndUpdate.ts'
import type { EachState } from '../../../eachState.ts'

function freshState(): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    feEachItems: new Map(),
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
  }
}

describe('scanAndUpdate — matching items', () => {
  it('skips binding apply when item reference is unchanged (Object.is)', () => {
    const item = { id: 'a', name: 'Alice' }
    const state = freshState()
    state.feEachItems.set('a', [document.createElement('div')])
    state.lastItems.set('a', item)
    const apply = vi.fn()
    state.bindings.set('a', [{ field: 'name', apply }])

    const result = scanAndUpdate(state, [item])

    expect(apply).not.toHaveBeenCalled()
    expect(result.matched).toBe(1)
  })

  it('applies bindings when item reference changed', () => {
    const state = freshState()
    state.feEachItems.set('a', [document.createElement('div')])
    state.lastItems.set('a', { id: 'a', name: 'Alice' })
    const apply = vi.fn()
    state.bindings.set('a', [{ field: 'name', apply }])

    scanAndUpdate(state, [{ id: 'a', name: 'Alicia' }])

    expect(apply).toHaveBeenCalledWith('Alicia')
  })

  it('skips bindings when none are registered for the key', () => {
    const state = freshState()
    state.feEachItems.set('a', [document.createElement('div')])
    state.lastItems.set('a', { id: 'a' })

    scanAndUpdate(state, [{ id: 'a', name: 'new' }])

    // No bindings for 'a' — no error, lastItems still updated
    expect(state.lastItems.get('a')).toEqual({ id: 'a', name: 'new' })
  })

  it('updates itemsByKey when present', () => {
    const state = freshState()
    state.feEachItems.set('a', [document.createElement('div')])
    state.lastItems.set('a', { id: 'a', n: 1 })
    const newItem = { id: 'a', n: 2 }

    scanAndUpdate(state, [newItem])

    expect(state.itemsByKey!.get('a')).toBe(newItem)
  })

  it('skips itemsByKey update when itemsByKey is undefined', () => {
    const state = freshState()
    delete (state as { itemsByKey?: Map<string, unknown> }).itemsByKey
    state.feEachItems.set('a', [document.createElement('div')])
    state.lastItems.set('a', { id: 'a', n: 1 })

    expect(() => scanAndUpdate(state, [{ id: 'a', n: 2 }])).not.toThrow()
  })
})

describe('scanAndUpdate — new items', () => {
  it('collects new items into toAdd', () => {
    const state = freshState()
    const result = scanAndUpdate(state, [{ id: 'a' }, { id: 'b' }])

    expect(result.toAdd).toEqual([{ id: 'a' }, { id: 'b' }])
    expect(result.matched).toBe(0)
    expect(result.newKeys.has('a')).toBe(true)
    expect(result.newKeys.has('b')).toBe(true)
  })

  it('handles mixed existing + new items', () => {
    const state = freshState()
    state.feEachItems.set('a', [document.createElement('div')])
    state.lastItems.set('a', { id: 'a' })

    const result = scanAndUpdate(state, [{ id: 'a' }, { id: 'b' }])

    expect(result.matched).toBe(1)
    expect(result.toAdd).toEqual([{ id: 'b' }])
    expect(result.newKeys.size).toBe(2)
  })
})

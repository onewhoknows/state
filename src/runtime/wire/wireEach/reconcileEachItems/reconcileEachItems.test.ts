// @vitest-environment jsdom
// src/runtime/wire/wireEach/reconcileEachItems/reconcileEachItems.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.mock('../../wireTree.ts', () => ({ wireTree: vi.fn() }))

import { reconcileEachItems } from './reconcileEachItems.ts'
import type { EachState } from '../../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
  vi.clearAllMocks()
})

function freshState(order?: string[]): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    children: new Map(),
    childrenOrder: order,
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
    indexByKey: new Map(),
  }
}

describe('reconcileEachItems — orchestrator', () => {
  it('returns orderChanged false for matching list', () => {
    const el = document.createElement('div')
    const state = freshState()
    state.children.set('a', [el])
    state.lastItems.set('a', { id: 'a' })

    const result = reconcileEachItems(document.createElement('div'), state, [{ id: 'a' }])

    expect(result.orderChanged).toBe(false)
  })

  it('returns orderChanged true when order differs', () => {
    const elA = document.createElement('div')
    const elB = document.createElement('div')
    const state = freshState()
    state.children.set('a', [elA])
    state.children.set('b', [elB])
    state.lastItems.set('a', { id: 'a' })
    state.lastItems.set('b', { id: 'b' })

    const result = reconcileEachItems(document.createElement('div'), state, [{ id: 'b' }, { id: 'a' }])

    expect(result.orderChanged).toBe(true)
  })

  it('syncs childrenOrder when present', () => {
    const state = freshState(['stale'])
    const result = reconcileEachItems(document.createElement('div'), state, [{ id: 'a' }, { id: 'b' }])

    expect(state.childrenOrder).toEqual(['a', 'b'])
    expect(result.orderChanged).toBe(false) // orderChanged reflects after-sync state
  })

  it('does not error when childrenOrder is undefined', () => {
    const state = freshState(undefined)
    expect(() => reconcileEachItems(document.createElement('div'), state, [{ id: 'a' }])).not.toThrow()
  })
})

describe('reconcileEachItems — indexByKey maintenance', () => {
  it('populates indexByKey from newList', () => {
    const state = freshState()
    reconcileEachItems(document.createElement('div'), state, [
      { id: 'a' }, { id: 'b' }, { id: 'c' },
    ])

    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
    expect(state.indexByKey!.get('c')).toBe(2)
  })

  it('clears stale keys when items are removed', () => {
    const state = freshState()
    state.children.set('a', [document.createElement('div')])
    state.children.set('b', [document.createElement('div')])
    state.lastItems.set('a', { id: 'a' })
    state.lastItems.set('b', { id: 'b' })
    state.indexByKey!.set('a', 0)
    state.indexByKey!.set('b', 1)

    reconcileEachItems(document.createElement('div'), state, [{ id: 'a' }])

    expect(state.indexByKey!.has('b')).toBe(false)
    expect(state.indexByKey!.get('a')).toBe(0)
  })

  it('rebuilds indexByKey on reorder — indices reflect list order', () => {
    const state = freshState()
    state.children.set('a', [document.createElement('div')])
    state.children.set('b', [document.createElement('div')])
    state.lastItems.set('a', { id: 'a' })
    state.lastItems.set('b', { id: 'b' })
    state.indexByKey!.set('a', 0)
    state.indexByKey!.set('b', 1)

    reconcileEachItems(document.createElement('div'), state, [
      { id: 'b' }, { id: 'a' },
    ])

    expect(state.indexByKey!.get('b')).toBe(0)
    expect(state.indexByKey!.get('a')).toBe(1)
  })

  it('indexByKey reflects list positions even for items with no DOM (no template)', () => {
    const state = freshState()
    state.children.set('a', [document.createElement('div')])
    state.lastItems.set('a', { id: 'a' })
    // No template — 'b' won't be added to children or itemsByKey

    reconcileEachItems(document.createElement('div'), state, [
      { id: 'a' }, { id: 'b' },
    ])

    // indexByKey is built from newList regardless of DOM state
    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
    // itemsByKey does NOT include 'b' (no DOM, no template)
    expect(state.itemsByKey!.has('b')).toBe(false)
    // children does NOT include 'b'
    expect(state.children.has('b')).toBe(false)
  })

  it('handles numeric keys — indexByKey keyed by string', () => {
    const state = freshState()
    state.children.set('1', [document.createElement('div')])
    state.children.set('2', [document.createElement('div')])
    state.lastItems.set('1', { id: 1 })
    state.lastItems.set('2', { id: 2 })

    reconcileEachItems(document.createElement('div'), state, [
      { id: 1 }, { id: 2 },
    ])

    expect(state.indexByKey!.get('1')).toBe(0)
    expect(state.indexByKey!.get('2')).toBe(1)
  })

  it('handles empty list — clears indexByKey', () => {
    const state = freshState()
    state.children.set('a', [document.createElement('div')])
    state.indexByKey!.set('a', 0)

    reconcileEachItems(document.createElement('div'), state, [])

    expect(state.indexByKey!.size).toBe(0)
  })

  it('preserves identical indices when an item changes value in-place', () => {
    const state = freshState()
    state.children.set('a', [document.createElement('div')])
    state.children.set('b', [document.createElement('div')])
    state.lastItems.set('a', { id: 'a', name: 'Alice' })
    state.lastItems.set('b', { id: 'b', name: 'Bob' })
    state.indexByKey!.set('a', 0)
    state.indexByKey!.set('b', 1)

    reconcileEachItems(document.createElement('div'), state, [
      { id: 'a', name: 'Alicia' }, { id: 'b', name: 'Bob' },
    ])

    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
    expect(state.itemsByKey!.get('a')).toEqual({ id: 'a', name: 'Alicia' })
  })

  it('creates indexByKey when absent (defensive — states wired before indexByKey existed)', () => {
    const state = freshState()
    delete (state as Partial<EachState>).indexByKey

    reconcileEachItems(document.createElement('div'), state, [
      { id: 'a' }, { id: 'b' },
    ])

    expect(state.indexByKey).toBeDefined()
    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
  })
})

// @vitest-environment jsdom
// src/runtime/wire/wireEach/handleArrayDelta.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./addOneEachItem.ts', () => ({ addOneEachItem: vi.fn() }))
vi.mock('./removeOneEachItem.ts', () => ({ removeOneEachItem: vi.fn() }))
vi.mock('./updateOneEachItem.ts', () => ({ updateOneEachItem: vi.fn() }))
vi.mock('./moveOneEachItem.ts', () => ({ moveOneEachItem: vi.fn() }))
vi.mock('./reconcileEachItems/reconcileEachItems.ts', () => ({ reconcileEachItems: vi.fn() }))

import { addOneEachItem } from './addOneEachItem.ts'
import { removeOneEachItem } from './removeOneEachItem.ts'
import { updateOneEachItem } from './updateOneEachItem.ts'
import { moveOneEachItem } from './moveOneEachItem.ts'
import { handleArrayDelta } from './handleArrayDelta.ts'
import type { EachState } from '../../eachState.ts'
import { reconcileEachItems } from './reconcileEachItems/reconcileEachItems.ts'

beforeEach(() => {
  vi.clearAllMocks()
})

function freshState(order: string[]): EachState {
  const indexByKey = new Map<string, number>()
  order.forEach((k, i) => indexByKey.set(k, i))
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    children: new Map(),
    childrenOrder: order,
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
    indexByKey,
  }
}

// ─── dispatch (existing coverage) ────────────────────────────────────────

describe('handleArrayDelta — dispatch', () => {
  it('returns early when childrenOrder is not set', () => {
    const state: EachState = { listId: 'test', keyField: 'id', template: null, children: new Map(), bindings: new Map(), lastItems: new Map() }
    handleArrayDelta(document.createElement('div'), state, { kind: 'add', index: 0, item: { id: 'a' } })
    expect(addOneEachItem).not.toHaveBeenCalled()
  })

  it('dispatches add delta to addOneEachItem', () => {
    const wrapper = document.createElement('div')
    const state = freshState([])
    handleArrayDelta(wrapper, state, { kind: 'add', index: 0, item: { id: 'a', name: 'Alice' } })
    expect(addOneEachItem).toHaveBeenCalledWith(wrapper, state, { id: 'a', name: 'Alice' }, 0, 'a')
  })

  it('dispatches remove delta to removeOneEachItem', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b'])
    handleArrayDelta(wrapper, state, { kind: 'remove', index: 1 })
    expect(removeOneEachItem).toHaveBeenCalledWith(state, 1, 'b')
  })

  it('dispatches update delta to updateOneEachItem', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a'])
    handleArrayDelta(wrapper, state, { kind: 'update', index: 0, item: { id: 'a', name: 'Alicia' } })
    expect(updateOneEachItem).toHaveBeenCalledWith(state, 'a', { id: 'a', name: 'Alicia' })
  })

  it('dispatches move delta to moveOneEachItem', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 0, to: 1 })
    expect(moveOneEachItem).toHaveBeenCalledWith(wrapper, state, 0, 1, 'a')
  })

  it('dispatches set delta to reconcileEachItems', () => {
    const wrapper = document.createElement('div')
    const state = freshState([])
    const newList = [{ id: 'a' }, { id: 'b' }]
    handleArrayDelta(wrapper, state, { kind: 'set', list: newList })
    expect(reconcileEachItems).toHaveBeenCalledWith(wrapper, state, newList)
  })

  it('skips remove when keyValue at index is missing', () => {
    const wrapper = document.createElement('div')
    const state = freshState([])
    handleArrayDelta(wrapper, state, { kind: 'remove', index: 5 })
    expect(removeOneEachItem).not.toHaveBeenCalled()
  })

  it('skips update when keyValue at index is missing', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a'])
    handleArrayDelta(wrapper, state, { kind: 'update', index: 5, item: { id: 'x', name: 'X' } })
    expect(updateOneEachItem).not.toHaveBeenCalled()
  })

  it('skips move when keyValue at from is missing', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 5, to: 0 })
    expect(moveOneEachItem).not.toHaveBeenCalled()
  })
})

// ─── indexByKey maintenance ────────────────────────────────────────────

describe('handleArrayDelta — indexByKey maintenance', () => {
  // ── add ──

  it('add at end — new key gets last index, no shift', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b'])
    handleArrayDelta(wrapper, state, { kind: 'add', index: 2, item: { id: 'c' } })

    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
    expect(state.indexByKey!.get('c')).toBe(2)
  })

  it('add at start — shifts all existing keys up by 1', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['b', 'c'])
    handleArrayDelta(wrapper, state, { kind: 'add', index: 0, item: { id: 'a' } })

    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
    expect(state.indexByKey!.get('c')).toBe(2)
  })

  it('add in middle — shifts only entries at >= index', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'c', 'd'])
    handleArrayDelta(wrapper, state, { kind: 'add', index: 1, item: { id: 'b' } })

    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
    expect(state.indexByKey!.get('c')).toBe(2)
    expect(state.indexByKey!.get('d')).toBe(3)
  })

  it('add to empty list', () => {
    const wrapper = document.createElement('div')
    const state = freshState([])
    handleArrayDelta(wrapper, state, { kind: 'add', index: 0, item: { id: 'a' } })

    expect(state.indexByKey!.size).toBe(1)
    expect(state.indexByKey!.get('a')).toBe(0)
  })

  // ── remove ──

  it('remove at end — deletes key, no shift', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b', 'c'])
    handleArrayDelta(wrapper, state, { kind: 'remove', index: 2 })

    expect(state.indexByKey!.has('c')).toBe(false)
    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
  })

  it('remove at start — deletes key, shifts rest down by 1', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b', 'c'])
    handleArrayDelta(wrapper, state, { kind: 'remove', index: 0 })

    expect(state.indexByKey!.has('a')).toBe(false)
    expect(state.indexByKey!.get('b')).toBe(0)
    expect(state.indexByKey!.get('c')).toBe(1)
  })

  it('remove in middle — shifts entries after index down by 1', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b', 'c', 'd'])
    handleArrayDelta(wrapper, state, { kind: 'remove', index: 1 })

    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.has('b')).toBe(false)
    expect(state.indexByKey!.get('c')).toBe(1)
    expect(state.indexByKey!.get('d')).toBe(2)
  })

  it('remove last remaining item', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a'])
    handleArrayDelta(wrapper, state, { kind: 'remove', index: 0 })

    expect(state.indexByKey!.size).toBe(0)
  })

  // ── update ──

  it('update — indexByKey unchanged', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b'])
    handleArrayDelta(wrapper, state, { kind: 'update', index: 0, item: { id: 'a', name: 'Alicia' } })

    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
  })

  // ── move ──

  it('move forward (from < to) — entries in (from, to] shift down, moved lands at to', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b', 'c', 'd'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 0, to: 2 })

    expect(state.indexByKey!.get('a')).toBe(2)
    expect(state.indexByKey!.get('b')).toBe(0)
    expect(state.indexByKey!.get('c')).toBe(1)
    expect(state.indexByKey!.get('d')).toBe(3)
  })

  it('move backward (from > to) — entries in [to, from) shift up, moved lands at to', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b', 'c', 'd'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 2, to: 0 })

    expect(state.indexByKey!.get('c')).toBe(0)
    expect(state.indexByKey!.get('a')).toBe(1)
    expect(state.indexByKey!.get('b')).toBe(2)
    expect(state.indexByKey!.get('d')).toBe(3)
  })

  it('move adjacent forward (from 0 to 1) — swap indices', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b', 'c'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 0, to: 1 })

    expect(state.indexByKey!.get('a')).toBe(1)
    expect(state.indexByKey!.get('b')).toBe(0)
    expect(state.indexByKey!.get('c')).toBe(2)
  })

  it('move adjacent backward (from 1 to 0) — swap indices', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b', 'c'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 1, to: 0 })

    expect(state.indexByKey!.get('a')).toBe(1)
    expect(state.indexByKey!.get('b')).toBe(0)
    expect(state.indexByKey!.get('c')).toBe(2)
  })

  it('move no-op (from === to) — indexByKey unchanged', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b', 'c'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 1, to: 1 })

    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
    expect(state.indexByKey!.get('c')).toBe(2)
  })

  it('move first to last — full range shift', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b', 'c', 'd'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 0, to: 3 })

    expect(state.indexByKey!.get('a')).toBe(3)
    expect(state.indexByKey!.get('b')).toBe(0)
    expect(state.indexByKey!.get('c')).toBe(1)
    expect(state.indexByKey!.get('d')).toBe(2)
  })

  it('move last to first — full range shift', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b', 'c', 'd'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 3, to: 0 })

    expect(state.indexByKey!.get('d')).toBe(0)
    expect(state.indexByKey!.get('a')).toBe(1)
    expect(state.indexByKey!.get('b')).toBe(2)
    expect(state.indexByKey!.get('c')).toBe(3)
  })

  // ── set ──

  it('set — delegates index maintenance to reconcileEachItems (no manual update)', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b'])

    // reconcileEachItems is mocked — it won't rebuild indexByKey.
    // This test verifies handleArrayDelta does NOT try to do it itself.
    handleArrayDelta(wrapper, state, { kind: 'set', list: [{ id: 'c' }] })

    expect(reconcileEachItems).toHaveBeenCalledTimes(1)
    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
  })

  // ── defensive: state without indexByKey ──

  it('handles state without indexByKey (legacy / not initialized)', () => {
    const wrapper = document.createElement('div')
    const state: EachState = {
      listId: 'test.list',
      keyField: 'id',
      template: null,
      children: new Map(),
      childrenOrder: ['a'],
      bindings: new Map(),
      lastItems: new Map(),
    }
    expect(() => handleArrayDelta(wrapper, state, { kind: 'add', index: 1, item: { id: 'b' } }))
      .not.toThrow()
  })

  // ── defensive: remove without indexByKey ──

  it('handles state without indexByKey on remove (false branch of line 50)', () => {
    const wrapper = document.createElement('div')
    const state: EachState = {
      listId: 'test.list',
      keyField: 'id',
      template: null,
      children: new Map(),
      childrenOrder: ['a', 'b'],
      bindings: new Map(),
      lastItems: new Map(),
    }
    expect(() => handleArrayDelta(wrapper, state, { kind: 'remove', index: 0 }))
      .not.toThrow()
    expect(removeOneEachItem).toHaveBeenCalledWith(state, 0, 'a')
  })
})

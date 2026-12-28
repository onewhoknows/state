// @vitest-environment jsdom
// src/runtime/wire/wireEach/reconcileEachItems/reconcileEachItems.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.mock('../../wireTree.ts', () => ({ wireTree: vi.fn() }))

import { reconcileEachItems } from './reconcileEachItems.ts'
import type { EachState, EachRecord } from '../../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
  vi.clearAllMocks()
})

function freshState(order?: string[]): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records: new Map(),
    childrenOrder: order,
  }
}

function rec(item: unknown, index: number, elements: Element[] = []): EachRecord {
  return { item, index, elements, bindings: [] }
}

describe('reconcileEachItems — orchestrator', () => {
  it('returns orderChanged false for matching list', () => {
    const el = document.createElement('div')
    const state = freshState()
    state.records.set('a', rec({ id: 'a' }, 0, [el]))

    const result = reconcileEachItems(document.createElement('div'), state, [{ id: 'a' }])

    expect(result.orderChanged).toBe(false)
  })

  it('returns orderChanged true when order differs', () => {
    const state = freshState()
    state.records.set('a', rec({ id: 'a' }, 0, [document.createElement('div')]))
    state.records.set('b', rec({ id: 'b' }, 1, [document.createElement('div')]))

    const result = reconcileEachItems(document.createElement('div'), state, [{ id: 'b' }, { id: 'a' }])

    expect(result.orderChanged).toBe(true)
  })

  it('syncs childrenOrder when present', () => {
    const state = freshState(['stale'])
    const result = reconcileEachItems(document.createElement('div'), state, [{ id: 'a' }, { id: 'b' }])

    expect(state.childrenOrder).toEqual(['a', 'b'])
    expect(result.orderChanged).toBe(false)
  })

  it('does not error when childrenOrder is undefined', () => {
    const state = freshState(undefined)
    expect(() => reconcileEachItems(document.createElement('div'), state, [{ id: 'a' }])).not.toThrow()
  })
})

describe('reconcileEachItems — record.index maintenance', () => {
  it('populates record.index from newList for new items', () => {
    const state = freshState()
    reconcileEachItems(document.createElement('div'), state, [
      { id: 'a' }, { id: 'b' }, { id: 'c' },
    ])

    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
    expect(state.records.get('c')!.index).toBe(2)
  })

  it('deletes records for removed items', () => {
    const state = freshState()
    state.records.set('a', rec({ id: 'a' }, 0, [document.createElement('div')]))
    state.records.set('b', rec({ id: 'b' }, 1, [document.createElement('div')]))

    reconcileEachItems(document.createElement('div'), state, [{ id: 'a' }])

    expect(state.records.has('b')).toBe(false)
    expect(state.records.get('a')!.index).toBe(0)
  })

  it('rebuilds record.index on reorder', () => {
    const state = freshState()
    state.records.set('a', rec({ id: 'a' }, 0, [document.createElement('div')]))
    state.records.set('b', rec({ id: 'b' }, 1, [document.createElement('div')]))

    reconcileEachItems(document.createElement('div'), state, [
      { id: 'b' }, { id: 'a' },
    ])

    expect(state.records.get('b')!.index).toBe(0)
    expect(state.records.get('a')!.index).toBe(1)
  })

  it('records covers list items even when no template exists', () => {
    // No template → addNew is a no-op; new items still get stub records
    // with index populated from newList position + elements = [].
    const state = freshState()
    state.records.set('a', rec({ id: 'a' }, 0, [document.createElement('div')]))

    reconcileEachItems(document.createElement('div'), state, [
      { id: 'a' }, { id: 'b' },
    ])

    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
    // Stub record exists but with no elements (addNew bailed without template)
    expect(state.records.get('b')!.elements).toEqual([])
    expect(state.records.has('b')).toBe(true)
  })

  it('handles numeric keys', () => {
    const state = freshState()
    state.records.set('1', rec({ id: 1 }, 0, [document.createElement('div')]))
    state.records.set('2', rec({ id: 2 }, 1, [document.createElement('div')]))

    reconcileEachItems(document.createElement('div'), state, [{ id: 1 }, { id: 2 }])

    expect(state.records.get('1')!.index).toBe(0)
    expect(state.records.get('2')!.index).toBe(1)
  })

  it('handles empty list — clears all records', () => {
    const state = freshState()
    state.records.set('a', rec({ id: 'a' }, 0, [document.createElement('div')]))

    reconcileEachItems(document.createElement('div'), state, [])

    expect(state.records.size).toBe(0)
  })

  it('preserves identical indices when item changes in place', () => {
    const state = freshState()
    state.records.set('a', rec({ id: 'a', name: 'Alice' }, 0, [document.createElement('div')]))
    state.records.set('b', rec({ id: 'b', name: 'Bob' }, 1, [document.createElement('div')]))

    reconcileEachItems(document.createElement('div'), state, [
      { id: 'a', name: 'Alicia' }, { id: 'b', name: 'Bob' },
    ])

    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
    expect(state.records.get('a')!.item).toEqual({ id: 'a', name: 'Alicia' })
  })

  it('runs addNew for new items after scan', () => {
    const wrapper = document.createElement('div')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    template.innerHTML = '<div data-each-item="__KEY__"></div>'
    wrapper.appendChild(template)

    const state = freshState()
    state.template = template

    reconcileEachItems(wrapper, state, [{ id: 'a' }])

    // Record exists + elements populated by addNew
    expect(state.records.has('a')).toBe(true)
    expect(state.records.get('a')!.elements).toHaveLength(1)
  })

  it('preserves bindings on matched records during reconcile', () => {
    const apply = vi.fn()
    const state = freshState()
    const record: EachRecord = {
      item: { id: 'a', name: 'Alice' },
      index: 0,
      elements: [document.createElement('div')],
      bindings: [{ field: 'name', apply }],
    }
    state.records.set('a', record)

    reconcileEachItems(document.createElement('div'), state, [{ id: 'a', name: 'Alicia' }])

    expect(apply).toHaveBeenCalledWith('Alicia')
    expect(state.records.get('a')!.bindings).toEqual(record.bindings)
  })

  it('does not run addNew when toAdd is empty (fast path)', () => {
    const state = freshState()
    state.records.set('a', rec({ id: 'a' }, 0, [document.createElement('div')]))

    reconcileEachItems(document.createElement('div'), state, [{ id: 'a' }])

    expect(state.records.size).toBe(1)
  })
})

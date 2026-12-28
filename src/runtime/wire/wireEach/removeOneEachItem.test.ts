// @vitest-environment jsdom
// src/runtime/wire/wireEach/removeOneEachItem.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { removeOneEachItem } from './removeOneEachItem.ts'
import { setEachState, getEachState, type EachState, type EachRecord } from '../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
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

function rec(item: unknown, index: number, elements: Element[] = [], bindings: EachRecord['bindings'] = []): EachRecord {
  return { item, index, elements, bindings }
}

function makeEl(key: string): HTMLElement {
  const el = document.createElement('div')
  el.setAttribute('data-each-item', key)
  return el
}

// ─── early returns ───────────────────────────────────────────────────

describe('removeOneEachItem — early returns', () => {
  it('returns early when childrenOrder is undefined', () => {
    const state = freshState(undefined)
    const el = makeEl('a')
    state.records.set('a', rec({ id: 'a' }, 0, [el], [{ field: 'name', apply: vi.fn() }]))

    removeOneEachItem(state, 0, 'a')

    // nothing touched
    expect(state.records.has('a')).toBe(true)
  })

  it('returns early when keyValue is not in records', () => {
    const state = freshState(['a', 'b'])
    const elA = makeEl('a')
    state.records.set('a', rec({ id: 'a' }, 0, [elA], [{ field: 'name', apply: vi.fn() }]))

    // 'b' is in order but not in records — early return
    removeOneEachItem(state, 1, 'b')

    expect(state.childrenOrder).toEqual(['a', 'b'])
    expect(state.records.has('a')).toBe(true)
  })
})

// ─── basic removal ───────────────────────────────────────────────────

describe('removeOneEachItem — basic removal', () => {
  it('removes the element, splices order, and deletes the record', () => {
    const state = freshState(['a', 'b', 'c'])
    const container = document.createElement('div')
    const elA = makeEl('a')
    const elB = makeEl('b')
    const elC = makeEl('c')
    container.append(elA, elB, elC)
    state.records.set('a', rec({ id: 'a' }, 0, [elA]))
    state.records.set('b', rec({ id: 'b' }, 1, [elB], [{ field: 'name', apply: vi.fn() }]))
    state.records.set('c', rec({ id: 'c' }, 2, [elC]))

    removeOneEachItem(state, 1, 'b')

    expect(container.contains(elB)).toBe(false)
    expect(container.contains(elA)).toBe(true)
    expect(container.contains(elC)).toBe(true)
    expect(state.childrenOrder).toEqual(['a', 'c'])
    expect(state.records.has('b')).toBe(false)
    expect(state.records.has('a')).toBe(true)
    expect(state.records.has('c')).toBe(true)
  })

  it('removes all elements when multiple are registered for the same key', () => {
    const state = freshState(['a'])
    const container = document.createElement('div')
    const el1 = makeEl('a')
    const el2 = makeEl('a')
    container.append(el1, el2)
    state.records.set('a', rec({ id: 'a' }, 0, [el1, el2]))

    removeOneEachItem(state, 0, 'a')

    expect(container.contains(el1)).toBe(false)
    expect(container.contains(el2)).toBe(false)
    expect(state.records.has('a')).toBe(false)
  })

  it('splices at index 0 correctly', () => {
    const state = freshState(['a', 'b'])
    state.records.set('a', rec({ id: 'a' }, 0, [makeEl('a')]))
    state.records.set('b', rec({ id: 'b' }, 1, [makeEl('b')]))

    removeOneEachItem(state, 0, 'a')

    expect(state.childrenOrder).toEqual(['b'])
    expect(state.records.has('a')).toBe(false)
    expect(state.records.has('b')).toBe(true)
  })

  it('splices at the last index correctly', () => {
    const state = freshState(['a', 'b'])
    state.records.set('a', rec({ id: 'a' }, 0, [makeEl('a')]))
    state.records.set('b', rec({ id: 'b' }, 1, [makeEl('b')]))

    removeOneEachItem(state, 1, 'b')

    expect(state.childrenOrder).toEqual(['a'])
    expect(state.records.has('b')).toBe(false)
  })

  it('does not shift remaining records indices (handleArrayDelta owns that)', () => {
    const state = freshState(['a', 'b', 'c'])
    state.records.set('a', rec({ id: 'a' }, 0, [makeEl('a')]))
    state.records.set('b', rec({ id: 'b' }, 1, [makeEl('b')]))
    state.records.set('c', rec({ id: 'c' }, 2, [makeEl('c')]))

    removeOneEachItem(state, 1, 'b')

    // 'a' stays 0, 'c' stays 2 (unchanged). handleArrayDelta shifts 'c' down.
    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('c')!.index).toBe(2)
  })
})

// ─── nested each cleanup ─────────────────────────────────────────────

describe('removeOneEachItem — nested each cleanup', () => {
  it('calls cleanup on a nested each state inside the removed element', () => {
    const state = freshState(['a'])
    const removedEl = makeEl('a')
    const nestedEl = document.createElement('div')
    nestedEl.setAttribute('data-state-each', 'nested.list')
    nestedEl.setAttribute('data-state-key', 'id')
    removedEl.appendChild(nestedEl)

    const nestedCleanup = vi.fn()
    const nestedState: EachState = {
      listId: 'nested.list',
      keyField: 'id',
      template: null,
      records: new Map(),
      cleanup: nestedCleanup,
    }
    setEachState(nestedEl, nestedState)

    state.records.set('a', rec({ id: 'a' }, 0, [removedEl]))

    removeOneEachItem(state, 0, 'a')

    expect(nestedCleanup).toHaveBeenCalledTimes(1)
  })

  it('calls cleanup for every nested each state inside the removed element', () => {
    const state = freshState(['a'])
    const removedEl = makeEl('a')

    const nested1 = document.createElement('div')
    nested1.setAttribute('data-state-each', 'nested.one')
    const nested2 = document.createElement('div')
    nested2.setAttribute('data-state-each', 'nested.two')
    removedEl.append(nested1, nested2)

    const cleanup1 = vi.fn()
    const cleanup2 = vi.fn()
    const s1: EachState = { listId: 'nested.one', keyField: 'id', template: null, records: new Map(), cleanup: cleanup1 }
    const s2: EachState = { listId: 'nested.two', keyField: 'id', template: null, records: new Map(), cleanup: cleanup2 }
    setEachState(nested1, s1)
    setEachState(nested2, s2)

    state.records.set('a', rec({ id: 'a' }, 0, [removedEl]))

    removeOneEachItem(state, 0, 'a')

    expect(cleanup1).toHaveBeenCalledTimes(1)
    expect(cleanup2).toHaveBeenCalledTimes(1)
  })

  it('does not throw when a nested each element has no registered state', () => {
    const state = freshState(['a'])
    const removedEl = makeEl('a')
    const nestedEl = document.createElement('div')
    nestedEl.setAttribute('data-state-each', 'nested.list')
    removedEl.appendChild(nestedEl)

    state.records.set('a', rec({ id: 'a' }, 0, [removedEl]))

    expect(() => removeOneEachItem(state, 0, 'a')).not.toThrow()
  })

  it('does not throw when a nested each state has no cleanup function', () => {
    const state = freshState(['a'])
    const removedEl = makeEl('a')
    const nestedEl = document.createElement('div')
    nestedEl.setAttribute('data-state-each', 'nested.list')
    removedEl.appendChild(nestedEl)

    const nestedState: EachState = {
      listId: 'nested.list',
      keyField: 'id',
      template: null,
      records: new Map(),
    }
    setEachState(nestedEl, nestedState)

    state.records.set('a', rec({ id: 'a' }, 0, [removedEl]))

    expect(() => removeOneEachItem(state, 0, 'a')).not.toThrow()
  })

  it('only cleans up nested each states that are descendants of the removed element', () => {
    const state = freshState(['a'])
    const container = document.createElement('div')

    const removedEl = makeEl('a')
    const innerChild = document.createElement('span')
    removedEl.appendChild(innerChild)

    const siblingEl = makeEl('sibling')
    const siblingNested = document.createElement('div')
    siblingNested.setAttribute('data-state-each', 'sibling.nested')
    siblingEl.appendChild(siblingNested)

    container.append(removedEl, siblingEl)

    const siblingCleanup = vi.fn()
    const siblingNestedState: EachState = {
      listId: 'sibling.nested',
      keyField: 'id',
      template: null,
      records: new Map(),
      cleanup: siblingCleanup,
    }
    setEachState(siblingNested, siblingNestedState)

    state.records.set('a', rec({ id: 'a' }, 0, [removedEl]))

    removeOneEachItem(state, 0, 'a')

    expect(siblingCleanup).not.toHaveBeenCalled()
  })
})

// ─── record deletion completeness ────────────────────────────────────

describe('removeOneEachItem — record deletion', () => {
  it('deletes the record entirely (item + elements + bindings)', () => {
    const state = freshState(['a'])
    const el = makeEl('a')
    const apply = vi.fn()
    state.records.set('a', rec({ id: 'a' }, 0, [el], [{ field: 'name', apply }]))

    removeOneEachItem(state, 0, 'a')

    expect(state.records.has('a')).toBe(false)
  })

  it('does not disturb other records', () => {
    const state = freshState(['a', 'b', 'c'])
    state.records.set('a', rec({ id: 'a' }, 0, [makeEl('a')]))
    state.records.set('b', rec({ id: 'b' }, 1, [makeEl('b')]))
    state.records.set('c', rec({ id: 'c' }, 2, [makeEl('c')]))

    removeOneEachItem(state, 1, 'b')

    expect(state.records.has('a')).toBe(true)
    expect(state.records.has('c')).toBe(true)
    expect(state.records.size).toBe(2)
  })
})

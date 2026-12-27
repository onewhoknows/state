// @vitest-environment jsdom

// src/runtime/wire/wireEach/removeOneEachItem.test.ts

import { removeOneEachItem } from './removeOneEachItem.ts'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setEachState, type EachState } from '../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

function freshState(order?: string[], withItemsByKey = true): EachState {
  const state: EachState = {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    children: new Map(),
    childrenOrder: order,
    bindings: new Map(),
    lastItems: new Map(),
  }
  if (withItemsByKey) state.itemsByKey = new Map()
  if (order) {
    const indexByKey = new Map<string, number>()
    order.forEach((k, i) => indexByKey.set(k, i))
    state.indexByKey = indexByKey
  }
  return state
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
    state.children.set('a', [el])
    state.bindings.set('a', {} as any)
    state.lastItems.set('a', { id: 'a' })

    removeOneEachItem(state, 0, 'a')

    // nothing touched
    expect(state.children.has('a')).toBe(true)
    expect(state.bindings.has('a')).toBe(true)
    expect(state.lastItems.has('a')).toBe(true)
  })

  it('returns early when keyValue is not in children', () => {
    const state = freshState(['a', 'b'])
    const elA = makeEl('a')
    state.children.set('a', [elA])
    state.bindings.set('a', {} as any)
    state.lastItems.set('a', { id: 'a' })

    // 'b' is in order but not in children — early return
    removeOneEachItem(state, 1, 'b')

    // order untouched, 'a' still present
    expect(state.childrenOrder).toEqual(['a', 'b'])
    expect(state.children.has('a')).toBe(true)
    expect(state.bindings.has('a')).toBe(true)
    expect(state.lastItems.has('a')).toBe(true)
  })
})

// ─── basic removal ───────────────────────────────────────────────────

describe('removeOneEachItem — basic removal', () => {
  it('removes the element, splices order, and deletes from all maps', () => {
    const state = freshState(['a', 'b', 'c'])
    const container = document.createElement('div')
    const elA = makeEl('a')
    const elB = makeEl('b')
    const elC = makeEl('c')
    container.append(elA, elB, elC)
    state.children.set('a', [elA])
    state.children.set('b', [elB])
    state.children.set('c', [elC])
    state.bindings.set('b', { x: {} } as any)
    state.lastItems.set('b', { id: 'b' })
    state.itemsByKey!.set('b', { id: 'b' })

    removeOneEachItem(state, 1, 'b')

    // DOM: removed only the target
    expect(container.contains(elB)).toBe(false)
    expect(container.contains(elA)).toBe(true)
    expect(container.contains(elC)).toBe(true)
    // order: spliced at index 1
    expect(state.childrenOrder).toEqual(['a', 'c'])
    // maps: all entries for 'b' gone
    expect(state.children.has('b')).toBe(false)
    expect(state.bindings.has('b')).toBe(false)
    expect(state.lastItems.has('b')).toBe(false)
    expect(state.itemsByKey!.has('b')).toBe(false)
  })

  it('removes all elements when multiple are registered for the same key', () => {
    const state = freshState(['a'])
    const container = document.createElement('div')
    const el1 = makeEl('a')
    const el2 = makeEl('a')
    container.append(el1, el2)
    state.children.set('a', [el1, el2])

    removeOneEachItem(state, 0, 'a')

    expect(container.contains(el1)).toBe(false)
    expect(container.contains(el2)).toBe(false)
    expect(state.children.has('a')).toBe(false)
  })

  it('splices at index 0 correctly', () => {
    const state = freshState(['a', 'b'])
    state.children.set('a', [makeEl('a')])
    state.children.set('b', [makeEl('b')])

    removeOneEachItem(state, 0, 'a')

    expect(state.childrenOrder).toEqual(['b'])
  })

  it('splices at the last index correctly', () => {
    const state = freshState(['a', 'b'])
    state.children.set('a', [makeEl('a')])
    state.children.set('b', [makeEl('b')])

    removeOneEachItem(state, 1, 'b')

    expect(state.childrenOrder).toEqual(['a'])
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
    const nestedState = freshState(['x'])
    nestedState.cleanup = nestedCleanup
    setEachState(nestedEl, nestedState)

    state.children.set('a', [removedEl])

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
    const s1 = freshState(['x']); s1.cleanup = cleanup1
    const s2 = freshState(['y']); s2.cleanup = cleanup2
    setEachState(nested1, s1)
    setEachState(nested2, s2)

    state.children.set('a', [removedEl])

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
    // no setEachState — getEachState returns undefined

    state.children.set('a', [removedEl])

    expect(() => removeOneEachItem(state, 0, 'a')).not.toThrow()
  })

  it('does not throw when a nested each state has no cleanup function', () => {
    const state = freshState(['a'])
    const removedEl = makeEl('a')
    const nestedEl = document.createElement('div')
    nestedEl.setAttribute('data-state-each', 'nested.list')
    removedEl.appendChild(nestedEl)

    const nestedState = freshState(['x'])
    // cleanup left undefined
    setEachState(nestedEl, nestedState)

    state.children.set('a', [removedEl])

    expect(() => removeOneEachItem(state, 0, 'a')).not.toThrow()
  })

  it('only cleans up nested each states that are descendants of the removed element', () => {
    // A sibling (not a descendant) has its own nested each — cleanup must
    // NOT fire for it. Verifies querySelectorAll scoping.
    const state = freshState(['a'])
    const container = document.createElement('div')

    const removedEl = makeEl('a')
    // give removedEl a child so the childElementCount > 0 guard runs
    const innerChild = document.createElement('span')
    removedEl.appendChild(innerChild)

    const siblingEl = makeEl('sibling')
    const siblingNested = document.createElement('div')
    siblingNested.setAttribute('data-state-each', 'sibling.nested')
    siblingEl.appendChild(siblingNested)

    container.append(removedEl, siblingEl)

    const siblingCleanup = vi.fn()
    const siblingNestedState = freshState(['y'])
    siblingNestedState.cleanup = siblingCleanup
    setEachState(siblingNested, siblingNestedState)

    state.children.set('a', [removedEl])

    removeOneEachItem(state, 0, 'a')

    expect(siblingCleanup).not.toHaveBeenCalled()
  })
})

// ─── itemsByKey optional ─────────────────────────────────────────────

describe('removeOneEachItem — itemsByKey optionality', () => {
  it('deletes the itemsByKey entry when itemsByKey is present', () => {
    const state = freshState(['a'], true)
    const el = makeEl('a')
    state.children.set('a', [el])
    state.itemsByKey!.set('a', { id: 'a' })

    removeOneEachItem(state, 0, 'a')

    expect(state.itemsByKey!.has('a')).toBe(false)
  })

  it('does not throw when itemsByKey is undefined', () => {
    const state = freshState(['a'], false)
    const el = makeEl('a')
    state.children.set('a', [el])

    expect(() => removeOneEachItem(state, 0, 'a')).not.toThrow()
    expect(state.children.has('a')).toBe(false)
    expect(state.childrenOrder).toEqual([])
  })
})

describe('removeOneEachItem — indexByKey maintenance', () => {
  it('remove last — O(1) path, no shift', () => {
    const state = freshState(['a', 'b', 'c'])
    state.children.set('a', [makeEl('a')])
    state.children.set('b', [makeEl('b')])
    state.children.set('c', [makeEl('c')])

    removeOneEachItem(state, 2, 'c')

    expect(state.indexByKey!.has('c')).toBe(false)
    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
  })

  it('remove middle — shifts entries after index down by 1', () => {
    const state = freshState(['a', 'b', 'c', 'd'])
    state.children.set('a', [makeEl('a')])
    state.children.set('b', [makeEl('b')])
    state.children.set('c', [makeEl('c')])
    state.children.set('d', [makeEl('d')])

    removeOneEachItem(state, 1, 'b')

    expect(state.indexByKey!.has('b')).toBe(false)
    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('c')).toBe(1)
    expect(state.indexByKey!.get('d')).toBe(2)
  })

  it('remove start — all remaining shift down', () => {
    const state = freshState(['a', 'b', 'c'])
    state.children.set('a', [makeEl('a')])
    state.children.set('b', [makeEl('b')])
    state.children.set('c', [makeEl('c')])

    removeOneEachItem(state, 0, 'a')

    expect(state.indexByKey!.has('a')).toBe(false)
    expect(state.indexByKey!.get('b')).toBe(0)
    expect(state.indexByKey!.get('c')).toBe(1)
  })

  it('remove only remaining item — map becomes empty', () => {
    const state = freshState(['a'])
    state.children.set('a', [makeEl('a')])

    removeOneEachItem(state, 0, 'a')

    expect(state.indexByKey!.size).toBe(0)
  })

  it('handles state without indexByKey (defensive)', () => {
    const state: EachState = {
      listId: 'test.list',
      keyField: 'id',
      template: null,
      children: new Map(),
      childrenOrder: ['a'],
      bindings: new Map(),
      lastItems: new Map(),
    }
    state.children.set('a', [makeEl('a')])

    expect(() => removeOneEachItem(state, 0, 'a')).not.toThrow()
    expect(state.childrenOrder).toEqual([])
    expect(state.children.has('a')).toBe(false)
  })
})

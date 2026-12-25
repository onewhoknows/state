// @vitest-environment jsdom
// src/runtime/wire/wireEach/removeEachItems.test.ts

import { removeEachItems } from './removeEachItems.ts'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setEachState, type EachState } from '../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

function freshState(eachItems: Map<string, Element[]> = new Map()): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    feEachItems: eachItems,
    bindings: new Map(),
    lastItems: new Map(),
  }
}

describe('removeEachItems — basic', () => {
  it('removes elements for keys not present in newList', () => {
    const rowA = document.createElement('div')
    const rowB = document.createElement('div')
    document.body.appendChild(rowA)
    document.body.appendChild(rowB)

    const state = freshState(new Map([['a', [rowA]], ['b', [rowB]]]))

    removeEachItems(state, [{ id: 'a' }])

    expect(rowA.parentNode).not.toBeNull()
    expect(rowB.parentNode).toBeNull()
  })

  it('deletes removed keys from rows, bindings, lastItems maps', () => {
    const rowB = document.createElement('div')
    document.body.appendChild(rowB)

    const state = freshState(new Map([['b', [rowB]]]))
    state.bindings.set('b', [{ field: 'name', apply: vi.fn() }])
    state.lastItems.set('b', { id: 'b', name: 'Bob' })

    removeEachItems(state, [{ id: 'a' }])

    expect(state.feEachItems.has('b')).toBe(false)
    expect(state.bindings.has('b')).toBe(false)
    expect(state.lastItems.has('b')).toBe(false)
  })

  it('skips keys still in newList', () => {
    const rowA = document.createElement('div')
    document.body.appendChild(rowA)

    const state = freshState(new Map([['a', [rowA]]]))
    state.bindings.set('a', [{ field: 'name', apply: vi.fn() }])
    state.lastItems.set('a', { id: 'a', name: 'Alice' })

    removeEachItems(state, [{ id: 'a' }])

    expect(rowA.parentNode).not.toBeNull()
    expect(state.feEachItems.has('a')).toBe(true)
    expect(state.bindings.has('a')).toBe(true)
    expect(state.lastItems.has('a')).toBe(true)
  })

  it('handles empty state.eachItems (no-op)', () => {
    const state = freshState()
    expect(() => removeEachItems(state, [{ id: 'a' }])).not.toThrow()
  })

  it('handles empty newList (removes everything)', () => {
    const rowA = document.createElement('div')
    const rowB = document.createElement('div')
    document.body.appendChild(rowA)
    document.body.appendChild(rowB)

    const state = freshState(new Map([['a', [rowA]], ['b', [rowB]]]))

    removeEachItems(state, [])

    expect(rowA.parentNode).toBeNull()
    expect(rowB.parentNode).toBeNull()
    expect(state.feEachItems.size).toBe(0)
  })

  it('removes multiple elements per key (fragment rows)', () => {
    const dt = document.createElement('dt')
    const dd = document.createElement('dd')
    document.body.appendChild(dt)
    document.body.appendChild(dd)

    const state = freshState(new Map([['a', [dt, dd]]]))

    removeEachItems(state, [])

    expect(dt.parentNode).toBeNull()
    expect(dd.parentNode).toBeNull()
  })
})

describe('removeEachItems — nested each cleanup', () => {
  it('calls cleanup on nested each wrappers before removal', () => {
    const cleanupSpy = vi.fn()
    const innerWrapper = document.createElement('div')
    innerWrapper.setAttribute('data-state-each', 'inner.list')

    setEachState(innerWrapper, {
      listId: 'inner.list',
      keyField: 'id',
      template: null,
      feEachItems: new Map(),
      bindings: new Map(),
      lastItems: new Map(),
      cleanup: cleanupSpy,
    })

    const row = document.createElement('div')
    row.appendChild(innerWrapper)
    document.body.appendChild(row)

    const state = freshState(new Map([['a', [row]]]))

    removeEachItems(state, [])

    expect(cleanupSpy).toHaveBeenCalledTimes(1)
  })

  it('skips cleanup when nested wrapper has no EachState', () => {
    const innerWrapper = document.createElement('div')
    innerWrapper.setAttribute('data-state-each', 'inner.list')

    const row = document.createElement('div')
    row.appendChild(innerWrapper)
    document.body.appendChild(row)

    const state = freshState(new Map([['a', [row]]]))

    expect(() => removeEachItems(state, [])).not.toThrow()
  })

  it('skips cleanup when EachState has no cleanup function', () => {
    const innerWrapper = document.createElement('div')
    innerWrapper.setAttribute('data-state-each', 'inner.list')

    setEachState(innerWrapper, {
      listId: 'inner.list',
      keyField: 'id',
      template: null,
      feEachItems: new Map(),
      bindings: new Map(),
      lastItems: new Map(),
    })

    const row = document.createElement('div')
    row.appendChild(innerWrapper)
    document.body.appendChild(row)

    const state = freshState(new Map([['a', [row]]]))

    expect(() => removeEachItems(state, [])).not.toThrow()
  })

  it('cleans up multiple nested each wrappers in one row', () => {
    const cleanup1 = vi.fn()
    const cleanup2 = vi.fn()

    const inner1 = document.createElement('div')
    inner1.setAttribute('data-state-each', 'list1')
    setEachState(inner1, {
      listId: 'list1', keyField: 'id', template: null,
      feEachItems: new Map(), bindings: new Map(), lastItems: new Map(),
      cleanup: cleanup1,
    })

    const inner2 = document.createElement('div')
    inner2.setAttribute('data-state-each', 'list2')
    setEachState(inner2, {
      listId: 'list2', keyField: 'id', template: null,
      feEachItems: new Map(), bindings: new Map(), lastItems: new Map(),
      cleanup: cleanup2,
    })

    const row = document.createElement('div')
    row.appendChild(inner1)
    row.appendChild(inner2)
    document.body.appendChild(row)

    const state = freshState(new Map([['a', [row]]]))

    removeEachItems(state, [])

    expect(cleanup1).toHaveBeenCalledTimes(1)
    expect(cleanup2).toHaveBeenCalledTimes(1)
  })
})

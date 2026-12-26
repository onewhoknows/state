// @vitest-environment jsdom
// src/runtime/wire/wireEach/moveOneEachItem.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { moveOneEachItem } from './moveOneEachItem.ts'
import type { EachState } from '../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

function makeItem(key: string): Element {
  const el = document.createElement('div')
  el.setAttribute('data-each-item', key)
  return el
}

function freshState(order: string[], feEachItems: Map<string, Element[]>): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    feEachItems,
    feEachItemOrder: order,
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
  }
}

describe('moveOneEachItem', () => {
  it('moves item forward (from < to) and updates order + DOM', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    const elB = makeItem('b')
    const elC = makeItem('c')
    wrapper.appendChild(elA)
    wrapper.appendChild(elB)
    wrapper.appendChild(elC)
    document.body.appendChild(wrapper)

    const state = freshState(['a', 'b', 'c'], new Map([['a', [elA]], ['b', [elB]], ['c', [elC]]]))
    moveOneEachItem(wrapper, state, 0, 2, 'a')

    expect(state.feEachItemOrder).toEqual(['b', 'c', 'a'])
    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]')).map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['b', 'c', 'a'])
  })

  it('moves item backward (from > to)', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    const elB = makeItem('b')
    const elC = makeItem('c')
    wrapper.appendChild(elA)
    wrapper.appendChild(elB)
    wrapper.appendChild(elC)
    document.body.appendChild(wrapper)

    const state = freshState(['a', 'b', 'c'], new Map([['a', [elA]], ['b', [elB]], ['c', [elC]]]))
    moveOneEachItem(wrapper, state, 2, 0, 'c')

    expect(state.feEachItemOrder).toEqual(['c', 'a', 'b'])
    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]')).map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['c', 'a', 'b'])
  })

  it('handles no state.feEachItemOrder (defensive)', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    wrapper.appendChild(elA)
    const state: EachState = { listId: 'test', keyField: 'id', template: null, feEachItems: new Map([['a', [elA]]]), bindings: new Map(), lastItems: new Map() }
    expect(() => moveOneEachItem(wrapper, state, 0, 1, 'a')).not.toThrow()
  })

  it('skips when element not in feEachItems', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a'], new Map())
    expect(() => moveOneEachItem(wrapper, state, 0, 1, 'a')).not.toThrow()
  })

  it('falls back to template when referenceKey has no registered elements (covers line 25 ?? branch)', () => {
    // After splice, order = ['b', 'a', 'c']. referenceKey = order[to + 1]
    // = order[2] = 'c'. feEachItems has no 'c' entry → `get('c')?.[0]`
    // is undefined → falls through to `state.template` (null here).
    // insertBefore(el, null) appends to end.
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    const elB = makeItem('b')
    wrapper.append(elA, elB)
    document.body.appendChild(wrapper)

    const state = freshState(['a', 'b', 'c'], new Map([['a', [elA]], ['b', [elB]]]))
    moveOneEachItem(wrapper, state, 0, 1, 'a')

    expect(state.feEachItemOrder).toEqual(['b', 'a', 'c'])
    // elA was appended at end (fallback to template → null → append)
    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]'))
      .map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['b', 'a'])
  })
})

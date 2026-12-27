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

function freshState(order: string[], children: Map<string, Element[]>): EachState {
  const indexByKey = new Map<string, number>()
  order.forEach((k, i) => indexByKey.set(k, i))
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    children,
    childrenOrder: order,
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
    indexByKey,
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

    expect(state.childrenOrder).toEqual(['b', 'c', 'a'])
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

    expect(state.childrenOrder).toEqual(['c', 'a', 'b'])
    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]')).map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['c', 'a', 'b'])
  })

  it('handles no state.childrenOrder (defensive)', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    wrapper.appendChild(elA)
    const state: EachState = { listId: 'test', keyField: 'id', template: null, children: new Map([['a', [elA]]]), bindings: new Map(), lastItems: new Map() }
    expect(() => moveOneEachItem(wrapper, state, 0, 1, 'a')).not.toThrow()
  })

  it('skips when element not in children', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a'], new Map())
    expect(() => moveOneEachItem(wrapper, state, 0, 1, 'a')).not.toThrow()
  })

  it('falls back to template when referenceKey has no registered elements (covers line 25 ?? branch)', () => {
    // After splice, order = ['b', 'a', 'c']. referenceKey = order[to + 1]
    // = order[2] = 'c'. children has no 'c' entry → `get('c')?.[0]`
    // is undefined → falls through to `state.template` (null here).
    // insertBefore(el, null) appends to end.
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    const elB = makeItem('b')
    wrapper.append(elA, elB)
    document.body.appendChild(wrapper)

    const state = freshState(['a', 'b', 'c'], new Map([['a', [elA]], ['b', [elB]]]))
    moveOneEachItem(wrapper, state, 0, 1, 'a')

    expect(state.childrenOrder).toEqual(['b', 'a', 'c'])
    // elA was appended at end (fallback to template → null → append)
    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]'))
      .map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['b', 'a'])
  })
})

describe('moveOneEachItem — indexByKey maintenance', () => {
  it('forward move — entries in (from, to] shift down, moved lands at to', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a'), elB = makeItem('b'), elC = makeItem('c'), elD = makeItem('d')
    wrapper.append(elA, elB, elC, elD)
    document.body.appendChild(wrapper)
    const state = freshState(
      ['a', 'b', 'c', 'd'],
      new Map([['a', [elA]], ['b', [elB]], ['c', [elC]], ['d', [elD]]]),
    )

    moveOneEachItem(wrapper, state, 0, 2, 'a')

    expect(state.indexByKey!.get('a')).toBe(2)
    expect(state.indexByKey!.get('b')).toBe(0)
    expect(state.indexByKey!.get('c')).toBe(1)
    expect(state.indexByKey!.get('d')).toBe(3)
  })

  it('backward move — entries in [to, from) shift up, moved lands at to', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a'), elB = makeItem('b'), elC = makeItem('c'), elD = makeItem('d')
    wrapper.append(elA, elB, elC, elD)
    document.body.appendChild(wrapper)
    const state = freshState(
      ['a', 'b', 'c', 'd'],
      new Map([['a', [elA]], ['b', [elB]], ['c', [elC]], ['d', [elD]]]),
    )

    moveOneEachItem(wrapper, state, 2, 0, 'c')

    expect(state.indexByKey!.get('c')).toBe(0)
    expect(state.indexByKey!.get('a')).toBe(1)
    expect(state.indexByKey!.get('b')).toBe(2)
    expect(state.indexByKey!.get('d')).toBe(3)
  })

  it('adjacent forward move (0 → 1) — swaps indices', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a'), elB = makeItem('b'), elC = makeItem('c')
    wrapper.append(elA, elB, elC)
    document.body.appendChild(wrapper)
    const state = freshState(
      ['a', 'b', 'c'],
      new Map([['a', [elA]], ['b', [elB]], ['c', [elC]]]),
    )

    moveOneEachItem(wrapper, state, 0, 1, 'a')

    expect(state.indexByKey!.get('a')).toBe(1)
    expect(state.indexByKey!.get('b')).toBe(0)
    expect(state.indexByKey!.get('c')).toBe(2)
  })

  it('adjacent backward move (1 → 0) — swaps indices', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a'), elB = makeItem('b'), elC = makeItem('c')
    wrapper.append(elA, elB, elC)
    document.body.appendChild(wrapper)
    const state = freshState(
      ['a', 'b', 'c'],
      new Map([['a', [elA]], ['b', [elB]], ['c', [elC]]]),
    )

    moveOneEachItem(wrapper, state, 1, 0, 'b')

    expect(state.indexByKey!.get('b')).toBe(0)
    expect(state.indexByKey!.get('a')).toBe(1)
    expect(state.indexByKey!.get('c')).toBe(2)
  })

  it('no-op move (from === to) — indices unchanged', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a'), elB = makeItem('b')
    wrapper.append(elA, elB)
    document.body.appendChild(wrapper)
    const state = freshState(
      ['a', 'b'],
      new Map([['a', [elA]], ['b', [elB]]]),
    )

    moveOneEachItem(wrapper, state, 1, 1, 'b')

    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
  })

  it('move first to last — full range shift', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a'), elB = makeItem('b'), elC = makeItem('c'), elD = makeItem('d')
    wrapper.append(elA, elB, elC, elD)
    document.body.appendChild(wrapper)
    const state = freshState(
      ['a', 'b', 'c', 'd'],
      new Map([['a', [elA]], ['b', [elB]], ['c', [elC]], ['d', [elD]]]),
    )

    moveOneEachItem(wrapper, state, 0, 3, 'a')

    expect(state.indexByKey!.get('a')).toBe(3)
    expect(state.indexByKey!.get('b')).toBe(0)
    expect(state.indexByKey!.get('c')).toBe(1)
    expect(state.indexByKey!.get('d')).toBe(2)
  })

  it('move last to first — full range shift', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a'), elB = makeItem('b'), elC = makeItem('c'), elD = makeItem('d')
    wrapper.append(elA, elB, elC, elD)
    document.body.appendChild(wrapper)
    const state = freshState(
      ['a', 'b', 'c', 'd'],
      new Map([['a', [elA]], ['b', [elB]], ['c', [elC]], ['d', [elD]]]),
    )

    moveOneEachItem(wrapper, state, 3, 0, 'd')

    expect(state.indexByKey!.get('d')).toBe(0)
    expect(state.indexByKey!.get('a')).toBe(1)
    expect(state.indexByKey!.get('b')).toBe(2)
    expect(state.indexByKey!.get('c')).toBe(3)
  })

  it('handles state without indexByKey (defensive)', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a'), elB = makeItem('b')
    wrapper.append(elA, elB)
    document.body.appendChild(wrapper)
    const state: EachState = {
      listId: 'test',
      keyField: 'id',
      template: null,
      children: new Map([['a', [elA]], ['b', [elB]]]),
      childrenOrder: ['a', 'b'],
      bindings: new Map(),
      lastItems: new Map(),
    }

    expect(() => moveOneEachItem(wrapper, state, 0, 1, 'a')).not.toThrow()
    expect(state.childrenOrder).toEqual(['b', 'a'])
  })
})

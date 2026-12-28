// @vitest-environment jsdom
// src/runtime/wire/wireEach/moveOneEachItem.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { moveOneEachItem } from './moveOneEachItem.ts'
import type { EachState, EachRecord } from '../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

function makeItem(key: string): Element {
  const el = document.createElement('div')
  el.setAttribute('data-each-item', key)
  return el
}

function freshState(
  order: string[],
  records: Map<string, EachRecord>,
  template: HTMLTemplateElement | null = null,
): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template,
    records,
    childrenOrder: order,
  }
}

function rec(item: unknown, index: number, elements: Element[]): EachRecord {
  return { item, index, elements, bindings: [] }
}

describe('moveOneEachItem — DOM + order', () => {
  it('moves item forward (from < to) and updates order + DOM', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    const elB = makeItem('b')
    const elC = makeItem('c')
    wrapper.append(elA, elB, elC)
    document.body.appendChild(wrapper)

    const state = freshState(
      ['a', 'b', 'c'],
      new Map([
        ['a', rec({ id: 'a' }, 0, [elA])],
        ['b', rec({ id: 'b' }, 1, [elB])],
        ['c', rec({ id: 'c' }, 2, [elC])],
      ]),
    )

    moveOneEachItem(wrapper, state, 0, 2, 'a')

    expect(state.childrenOrder).toEqual(['b', 'c', 'a'])
    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]'))
      .map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['b', 'c', 'a'])
  })

  it('moves item backward (from > to)', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    const elB = makeItem('b')
    const elC = makeItem('c')
    wrapper.append(elA, elB, elC)
    document.body.appendChild(wrapper)

    const state = freshState(
      ['a', 'b', 'c'],
      new Map([
        ['a', rec({ id: 'a' }, 0, [elA])],
        ['b', rec({ id: 'b' }, 1, [elB])],
        ['c', rec({ id: 'c' }, 2, [elC])],
      ]),
    )

    moveOneEachItem(wrapper, state, 2, 0, 'c')

    expect(state.childrenOrder).toEqual(['c', 'a', 'b'])
    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]'))
      .map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['c', 'a', 'b'])
  })
})

describe('moveOneEachItem — defensive', () => {
  it('handles no state.childrenOrder', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    wrapper.appendChild(elA)
    const state: EachState = {
      listId: 'test',
      keyField: 'id',
      template: null,
      records: new Map([['a', rec({ id: 'a' }, 0, [elA])]]),
      // childrenOrder undefined
    }
    expect(() => moveOneEachItem(wrapper, state, 0, 1, 'a')).not.toThrow()
  })

  it('skips when record is not in state.records', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a'], new Map())
    expect(() => moveOneEachItem(wrapper, state, 0, 1, 'a')).not.toThrow()
  })

  it('falls back to template when referenceKey has no registered record', () => {
    // After splice, order = ['b', 'a', 'c']. referenceKey = order[to + 1]
    // = order[2] = 'c'. records has no 'c' entry → falls back to template (null).
    // insertBefore(el, null) appends to end.
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    const elB = makeItem('b')
    wrapper.append(elA, elB)
    document.body.appendChild(wrapper)

    const state = freshState(
      ['a', 'b', 'c'],
      new Map([
        ['a', rec({ id: 'a' }, 0, [elA])],
        ['b', rec({ id: 'b' }, 1, [elB])],
      ]),
    )

    moveOneEachItem(wrapper, state, 0, 1, 'a')

    expect(state.childrenOrder).toEqual(['b', 'a', 'c'])
    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]'))
      .map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['b', 'a'])
  })
})

describe('moveOneEachItem — does not touch record.index', () => {
  it('leaves record.index values untouched (handleArrayDelta owns index shifting)', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    const elB = makeItem('b')
    const elC = makeItem('c')
    wrapper.append(elA, elB, elC)
    document.body.appendChild(wrapper)

    const state = freshState(
      ['a', 'b', 'c'],
      new Map([
        ['a', rec({ id: 'a' }, 0, [elA])],
        ['b', rec({ id: 'b' }, 1, [elB])],
        ['c', rec({ id: 'c' }, 2, [elC])],
      ]),
    )

    moveOneEachItem(wrapper, state, 0, 2, 'a')

    // Pre-condition: this handler is DOM + order only.
    // Index adjustment is handleArrayDelta's responsibility — the
    // double-shift bug from the pre-consolidation code (both this handler
    // AND handleArrayDelta shifting) is prevented by design here.
    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
    expect(state.records.get('c')!.index).toBe(2)
  })
})

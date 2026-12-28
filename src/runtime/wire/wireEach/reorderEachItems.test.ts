// @vitest-environment jsdom
// src/runtime/wire/wireEach/reorderEachItems.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { reorderEachItems } from './reorderEachItems.ts'
import type { EachState, EachRecord } from '../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

function makeEl(key: string): Element {
  const el = document.createElement('div')
  el.setAttribute('data-each-item', key)
  return el
}

function freshState(
  records: Map<string, EachRecord>,
  template: HTMLTemplateElement | null,
): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template,
    records,
  }
}

function makeTemplate(): HTMLTemplateElement {
  const t = document.createElement('template')
  t.setAttribute('data-each-template', '')
  return t
}

function rec(elements: Element[]): EachRecord {
  return { item: {}, index: 0, elements, bindings: [] }
}

describe('reorderEachItems — no template', () => {
  it('is a no-op when state.template is null', () => {
    const wrapper = document.createElement('div')
    const elA = makeEl('a')
    const elB = makeEl('b')
    wrapper.append(elA, elB)
    document.body.appendChild(wrapper)

    const state = freshState(
      new Map([['a', rec([elA])], ['b', rec([elB])]]),
      null,
    )

    reorderEachItems(wrapper, state, [{ id: 'b' }, { id: 'a' }])

    // No reordering — DOM stays as-is
    const domOrder = Array.from(wrapper.children).map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['a', 'b'])
  })
})

describe('reorderEachItems — happy path', () => {
  it('reorders DOM elements to match newList order', () => {
    const wrapper = document.createElement('div')
    const elA = makeEl('a')
    const elB = makeEl('b')
    const elC = makeEl('c')
    const template = makeTemplate()
    wrapper.append(elA, elB, elC, template)
    document.body.appendChild(wrapper)

    const state = freshState(
      new Map([
        ['a', rec([elA])],
        ['b', rec([elB])],
        ['c', rec([elC])],
      ]),
      template,
    )

    reorderEachItems(wrapper, state, [{ id: 'c' }, { id: 'a' }, { id: 'b' }])

    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]'))
      .map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['c', 'a', 'b'])
  })

  it('reorders with a fragment record (multiple elements per key)', () => {
    const wrapper = document.createElement('div')
    const dtA = makeEl('a')
    const ddA = makeEl('a')
    const dtB = makeEl('b')
    const template = makeTemplate()
    wrapper.append(dtA, ddA, dtB, template)

    const state = freshState(
      new Map([
        ['a', rec([dtA, ddA])],
        ['b', rec([dtB])],
      ]),
      template,
    )

    reorderEachItems(wrapper, state, [{ id: 'b' }, { id: 'a' }])

    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]'))
    expect(domOrder[0]).toBe(dtB)
    expect(domOrder[1]).toBe(dtA)
    expect(domOrder[2]).toBe(ddA)
  })
})

describe('reorderEachItems — no-op optimization', () => {
  it('does not call insertBefore when order already matches', () => {
    const wrapper = document.createElement('div')
    const elA = makeEl('a')
    const elB = makeEl('b')
    const template = makeTemplate()
    wrapper.append(elA, elB, template)

    const state = freshState(
      new Map([
        ['a', rec([elA])],
        ['b', rec([elB])],
      ]),
      template,
    )

    const insertSpy = vi.spyOn(wrapper, 'insertBefore')

    reorderEachItems(wrapper, state, [{ id: 'a' }, { id: 'b' }])

    expect(insertSpy).not.toHaveBeenCalled()
    insertSpy.mockRestore()
  })

  it('inserts only the elements that moved', () => {
    const wrapper = document.createElement('div')
    const elA = makeEl('a')
    const elB = makeEl('b')
    const elC = makeEl('c')
    const template = makeTemplate()
    wrapper.append(elA, elB, elC, template)

    const state = freshState(
      new Map([
        ['a', rec([elA])],
        ['b', rec([elB])],
        ['c', rec([elC])],
      ]),
      template,
    )

    const insertSpy = vi.spyOn(wrapper, 'insertBefore')

    // Swap first two — 'c' stays at the end
    reorderEachItems(wrapper, state, [{ id: 'b' }, { id: 'a' }, { id: 'c' }])

    // At most 2 insertBefore calls (for b and a) — c is already in place
    expect(insertSpy.mock.calls.length).toBeLessThanOrEqual(2)
    insertSpy.mockRestore()
  })
})

describe('reorderEachItems — defensive', () => {
  it('skips items with no record', () => {
    const wrapper = document.createElement('div')
    const elA = makeEl('a')
    const template = makeTemplate()
    wrapper.append(elA, template)

    const state = freshState(
      new Map([['a', rec([elA])]]),
      template,
    )

    // newList mentions 'b' but no record exists for it
    expect(() => reorderEachItems(wrapper, state, [{ id: 'a' }, { id: 'b' }])).not.toThrow()
  })

  it('skips stub records (elements: [])', () => {
    const wrapper = document.createElement('div')
    const elA = makeEl('a')
    const template = makeTemplate()
    wrapper.append(elA, template)

    const state = freshState(
      new Map([
        ['a', rec([elA])],
        ['b', rec([])],  // stub — no DOM yet
      ]),
      template,
    )

    expect(() => reorderEachItems(wrapper, state, [{ id: 'a' }, { id: 'b' }])).not.toThrow()
  })

  it('handles an empty newList (expected: empty → no-op)', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate()
    wrapper.appendChild(template)

    const state = freshState(new Map(), template)

    expect(() => reorderEachItems(wrapper, state, [])).not.toThrow()
  })

  it('handles a null template (defensive — covered above but explicit)', () => {
    const wrapper = document.createElement('div')
    const elA = makeEl('a')
    wrapper.appendChild(elA)

    const state = freshState(new Map([['a', rec([elA])]]), null)

    expect(() => reorderEachItems(wrapper, state, [{ id: 'a' }])).not.toThrow()
  })
})

describe('reorderEachItems — multi-element end-to-end', () => {
  it('reverses order of 4 items', () => {
    const wrapper = document.createElement('div')
    const els = ['a', 'b', 'c', 'd'].map(k => makeEl(k))
    const template = makeTemplate()
    wrapper.append(...els, template)

    const state = freshState(
      new Map([
        ['a', rec([els[0]!])],
        ['b', rec([els[1]!])],
        ['c', rec([els[2]!])],
        ['d', rec([els[3]!])],
      ]),
      template,
    )

    reorderEachItems(wrapper, state, [
      { id: 'd' }, { id: 'c' }, { id: 'b' }, { id: 'a' },
    ])

    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]'))
      .map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['d', 'c', 'b', 'a'])
  })
})

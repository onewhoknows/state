// @vitest-environment jsdom
// src/runtime/wire/wireEach/addOneEachItem.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.mock('../wireTree.ts', () => ({ wireTree: vi.fn() }))

import { addOneEachItem } from './addOneEachItem.ts'
import { wireTree } from '../wireTree.ts'
import type { EachState } from '../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
  vi.clearAllMocks()
})

function makeTemplate(html: string): HTMLTemplateElement {
  const t = document.createElement('template')
  t.setAttribute('data-each-template', '')
  t.innerHTML = html
  return t
}

function freshState(
  childrenOrder: string[],
  children: Map<string, Element[]>,
  template: HTMLTemplateElement | null,
): EachState {
  const indexByKey = new Map<string, number>()
  childrenOrder.forEach((k, i) => indexByKey.set(k, i))
  return {
    listId: 'test.list',
    keyField: 'id',
    template,
    children,
    childrenOrder,
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
    indexByKey,
  }
}

describe('addOneEachItem — append at end', () => {
  it('appends at the end and updates order + maps', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"><span data-state-text="__each-item__:__KEY__:name"></span></div>`)
    wrapper.appendChild(template)

    const state = freshState(['a'], new Map([['a', [document.createElement('div')]]]), template)
    const item = { id: 'b', name: 'Bob' }

    addOneEachItem(wrapper, state, item, 1, 'b')

    expect(state.childrenOrder).toEqual(['a', 'b'])
    expect(state.children.get('b')).toHaveLength(1)
    expect(wireTree).toHaveBeenCalled()
  })
})

describe('addOneEachItem — insert at middle', () => {
  it('splices keyValue into order at index and inserts DOM before existing', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)

    const elA = document.createElement('div')
    elA.setAttribute('data-each-item', 'a')
    const elC = document.createElement('div')
    elC.setAttribute('data-each-item', 'c')
    wrapper.insertBefore(elA, template)
    wrapper.insertBefore(elC, template)

    const state = freshState(['a', 'c'], new Map([['a', [elA]], ['c', [elC]]]), template)
    const item = { id: 'b', name: 'Bob' }

    addOneEachItem(wrapper, state, item, 1, 'b')

    expect(state.childrenOrder).toEqual(['a', 'b', 'c'])
    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]')).map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['a', 'b', 'c'])
  })
})

describe('addOneEachItem — no template', () => {
  it('is a no-op when state.template is null', () => {
    const wrapper = document.createElement('div')
    const state = freshState([], new Map(), null)
    addOneEachItem(wrapper, state, { id: 'x' }, 0, 'x')
    expect(state.children.size).toBe(0)
  })
})

describe('addOneEachItem — empty elements from template', () => {
  it('is a no-op when cloneTemplateEachItem returns no elements (covers line 23)', () => {
    // Empty template content — no [data-each-item] elements to clone.
    // cloneTemplateEachItem returns [] → early return before DOM mutation.
    const wrapper = document.createElement('div')
    const template = makeTemplate('')  // empty content
    wrapper.appendChild(template)

    const state = freshState([], new Map(), template)
    addOneEachItem(wrapper, state, { id: 'x', name: 'X' }, 0, 'x')

    // Nothing was mutated
    expect(state.children.size).toBe(0)
    expect(state.childrenOrder).toEqual([])
    expect(state.lastItems.size).toBe(0)
    expect(wireTree).not.toHaveBeenCalled()
    // DOM untouched — only the template element remains
    expect(wrapper.children.length).toBe(1)
    expect(wrapper.children[0]).toBe(template)
  })
})

describe('addOneEachItem — reference element fallback', () => {
  it('falls back to template when existingKey has no registered elements (covers line 29 ?? branch)', () => {
    // order says 'c' lives at index 1, but feEachItems has no entry for 'c'.
    // addOneEachItem must resolve the reference element via `?? template`
    // instead of `feEachItems.get('c')[0]`.
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)

    const elA = document.createElement('div')
    elA.setAttribute('data-each-item', 'a')
    wrapper.insertBefore(elA, template)

    const state = freshState(['a', 'c'], new Map([['a', [elA]]]), template)
    addOneEachItem(wrapper, state, { id: 'b', name: 'Bob' }, 1, 'b')

    // Inserted before the template (fallback) → appended after elA in DOM order
    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]'))
      .map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['a', 'b'])
    expect(state.childrenOrder).toEqual(['a', 'b', 'c'])
  })
})

describe('addOneEachItem — binds new item', () => {
  it('applies registered bindings to the new element', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)

    const apply = vi.fn()
    const state = freshState([], new Map(), template)
    state.bindings.set('x', [{ field: 'name', apply }])

    addOneEachItem(wrapper, state, { id: 'x', name: 'Xavier' }, 0, 'x')

    expect(apply).toHaveBeenCalledWith('Xavier')
  })
})

describe('addOneEachItem — indexByKey maintenance', () => {
  it('append at end — O(1) path, no shift, records index', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    const elA = document.createElement('div')
    elA.setAttribute('data-each-item', 'a')
    wrapper.insertBefore(elA, template)
    const state = freshState(['a'], new Map([['a', [elA]]]), template)

    addOneEachItem(wrapper, state, { id: 'b' }, 1, 'b')

    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
  })

  it('insert at start — shifts all existing entries up', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    const elB = document.createElement('div')
    elB.setAttribute('data-each-item', 'b')
    const elC = document.createElement('div')
    elC.setAttribute('data-each-item', 'c')
    wrapper.insertBefore(elB, template)
    wrapper.insertBefore(elC, template)
    const state = freshState(['b', 'c'], new Map([['b', [elB]], ['c', [elC]]]), template)

    addOneEachItem(wrapper, state, { id: 'a' }, 0, 'a')

    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
    expect(state.indexByKey!.get('c')).toBe(2)
  })

  it('insert in middle — shifts entries at >= index only', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    const elA = document.createElement('div')
    elA.setAttribute('data-each-item', 'a')
    const elC = document.createElement('div')
    elC.setAttribute('data-each-item', 'c')
    wrapper.insertBefore(elA, template)
    wrapper.insertBefore(elC, template)
    const state = freshState(['a', 'c'], new Map([['a', [elA]], ['c', [elC]]]), template)

    addOneEachItem(wrapper, state, { id: 'b' }, 1, 'b')

    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
    expect(state.indexByKey!.get('c')).toBe(2)
  })

  it('add to empty list — index 0', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    const state = freshState([], new Map(), template)

    addOneEachItem(wrapper, state, { id: 'a' }, 0, 'a')

    expect(state.indexByKey!.get('a')).toBe(0)
  })

  it('handles state without indexByKey (defensive)', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    const state: EachState = {
      listId: 'test.list',
      keyField: 'id',
      template,
      children: new Map(),
      childrenOrder: [],
      bindings: new Map(),
      lastItems: new Map(),
    }

    expect(() => addOneEachItem(wrapper, state, { id: 'a' }, 0, 'a')).not.toThrow()
    expect(state.childrenOrder).toEqual(['a'])
  })
})

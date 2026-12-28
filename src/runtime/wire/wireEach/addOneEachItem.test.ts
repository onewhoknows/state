// @vitest-environment jsdom
// src/runtime/wire/wireEach/addOneEachItem.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.mock('../wireTree.ts', () => ({ wireTree: vi.fn() }))

import { addOneEachItem } from './addOneEachItem.ts'
import { wireTree } from '../wireTree.ts'
import type { EachState, EachRecord } from '../../eachState.ts'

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
  order: string[],
  template: HTMLTemplateElement | null,
  records: Map<string, EachRecord> = new Map(),
): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template,
    records,
    childrenOrder: order,
  }
}

function rec(item: unknown, index: number, elements: Element[] = []): EachRecord {
  return { item, index, elements, bindings: [] }
}

describe('addOneEachItem — append at end', () => {
  it('appends at end, splices order, and creates a record', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate('<div data-each-item="__KEY__"></div>')
    wrapper.appendChild(template)
    const elA = document.createElement('div')
    elA.setAttribute('data-each-item', 'a')
    wrapper.insertBefore(elA, template)

    const records = new Map([['a', rec({ id: 'a' }, 0, [elA])]])
    const state = freshState(['a'], template, records)
    const item = { id: 'b', name: 'Bob' }

    addOneEachItem(wrapper, state, item, 1, 'b')

    expect(state.childrenOrder).toEqual(['a', 'b'])
    expect(state.records.has('b')).toBe(true)
    expect(state.records.get('b')!.elements).toHaveLength(1)
    expect(state.records.get('b')!.item).toBe(item)
    expect(wireTree).toHaveBeenCalled()
  })
})

describe('addOneEachItem — insert at middle', () => {
  it('splices keyValue into order at index and inserts DOM before existing', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate('<div data-each-item="__KEY__"></div>')
    wrapper.appendChild(template)
    const elA = document.createElement('div')
    elA.setAttribute('data-each-item', 'a')
    const elC = document.createElement('div')
    elC.setAttribute('data-each-item', 'c')
    wrapper.insertBefore(elA, template)
    wrapper.insertBefore(elC, template)

    const records = new Map([
      ['a', rec({ id: 'a' }, 0, [elA])],
      ['c', rec({ id: 'c' }, 1, [elC])],
    ])
    const state = freshState(['a', 'c'], template, records)

    addOneEachItem(wrapper, state, { id: 'b', name: 'Bob' }, 1, 'b')

    expect(state.childrenOrder).toEqual(['a', 'b', 'c'])
    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]'))
      .map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['a', 'b', 'c'])
  })

  it('does not shift existing record indices (handleArrayDelta owns that)', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate('<div data-each-item="__KEY__"></div>')
    wrapper.appendChild(template)
    const elB = document.createElement('div')
    elB.setAttribute('data-each-item', 'b')
    wrapper.insertBefore(elB, template)

    const records = new Map([['b', rec({ id: 'b' }, 0, [elB])]])
    const state = freshState(['b'], template, records)

    addOneEachItem(wrapper, state, { id: 'a' }, 0, 'a')

    // Existing record 'b' retains its original index — handleArrayDelta shifts
    expect(state.records.get('b')!.index).toBe(0)
    // New record has -1 sentinel — handleArrayDelta sets it
    expect(state.records.get('a')!.index).toBe(-1)
  })
})

describe('addOneEachItem — record shape', () => {
  it('creates record with index: -1 sentinel (handleArrayDelta sets final index)', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate('<div data-each-item="__KEY__"></div>')
    wrapper.appendChild(template)
    const state = freshState([], template)

    addOneEachItem(wrapper, state, { id: 'a' }, 0, 'a')

    expect(state.records.get('a')!.index).toBe(-1)
  })

  it('preserves the item reference (no copy)', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate('<div data-each-item="__KEY__"></div>')
    wrapper.appendChild(template)
    const item = { id: 'a', name: 'Alice' }
    const state = freshState([], template)

    addOneEachItem(wrapper, state, item, 0, 'a')

    expect(state.records.get('a')!.item).toBe(item)
  })
})

describe('addOneEachItem — no template', () => {
  it('is a no-op when state.template is null', () => {
    const wrapper = document.createElement('div')
    const state = freshState([], null)

    addOneEachItem(wrapper, state, { id: 'x' }, 0, 'x')

    expect(state.records.size).toBe(0)
    expect(state.childrenOrder).toEqual([])
  })
})

describe('addOneEachItem — empty elements from template', () => {
  it('is a no-op when cloneTemplateEachItem returns no elements', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate('')
    wrapper.appendChild(template)
    const state = freshState([], template)

    addOneEachItem(wrapper, state, { id: 'x', name: 'X' }, 0, 'x')

    expect(state.records.size).toBe(0)
    expect(state.childrenOrder).toEqual([])
    expect(wireTree).not.toHaveBeenCalled()
    expect(wrapper.children.length).toBe(1)
    expect(wrapper.children[0]).toBe(template)
  })
})

describe('addOneEachItem — reference element fallback', () => {
  it('falls back to template when existingKey has no registered record', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate('<div data-each-item="__KEY__"></div>')
    wrapper.appendChild(template)
    const elA = document.createElement('div')
    elA.setAttribute('data-each-item', 'a')
    wrapper.insertBefore(elA, template)

    // order says 'c' lives at index 1, but records has no entry for 'c'
    const records = new Map([['a', rec({ id: 'a' }, 0, [elA])]])
    const state = freshState(['a', 'c'], template, records)

    addOneEachItem(wrapper, state, { id: 'b', name: 'Bob' }, 1, 'b')

    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]'))
      .map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['a', 'b'])
    expect(state.childrenOrder).toEqual(['a', 'b', 'c'])
  })

  it('uses existing record element as reference when present', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate('<div data-each-item="__KEY__"></div>')
    wrapper.appendChild(template)
    const elA = document.createElement('div')
    elA.setAttribute('data-each-item', 'a')
    const elC = document.createElement('div')
    elC.setAttribute('data-each-item', 'c')
    wrapper.insertBefore(elA, template)
    wrapper.insertBefore(elC, template)

    const records = new Map([
      ['a', rec({ id: 'a' }, 0, [elA])],
      ['c', rec({ id: 'c' }, 1, [elC])],
    ])
    const state = freshState(['a', 'c'], template, records)

    addOneEachItem(wrapper, state, { id: 'b' }, 1, 'b')

    // 'b' inserted between 'a' and 'c' in DOM
    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]'))
      .map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['a', 'b', 'c'])
  })
})

describe('addOneEachItem — binds new item', () => {
  it('applies bindings registered during wireTree to the new record', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate('<div data-each-item="__KEY__"></div>')
    wrapper.appendChild(template)
    const state = freshState([], template)
    const apply = vi.fn()

    // wireTree pushes into record.bindings (registerEachBinding path)
    vi.mocked(wireTree).mockImplementation(() => {
      state.records.get('x')!.bindings.push({ field: 'name', apply })
    })

    addOneEachItem(wrapper, state, { id: 'x', name: 'Xavier' }, 0, 'x')

    expect(apply).toHaveBeenCalledWith('Xavier')
  })

  it('does not apply bindings when none were registered', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate('<div data-each-item="__KEY__"></div>')
    wrapper.appendChild(template)
    const state = freshState([], template)

    // wireTree no-op — no bindings registered
    addOneEachItem(wrapper, state, { id: 'x', name: 'Xavier' }, 0, 'x')

    expect(state.records.get('x')!.bindings).toEqual([])
  })
})

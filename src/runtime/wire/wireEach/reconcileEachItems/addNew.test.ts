// @vitest-environment jsdom
// src/runtime/wire/wireEach/reconcileEachItems/addNew.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('../../wireTree.ts', () => ({ wireTree: vi.fn() }))

import { addNew } from './addNew.ts'
import { wireTree } from '../../wireTree.ts'
import type { EachState, EachRecord } from '../../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
  vi.clearAllMocks()
})

function freshState(): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records: new Map(),
  }
}

function setupTemplate(wrapper: Element): HTMLTemplateElement {
  const template = document.createElement('template')
  template.setAttribute('data-each-template', '')
  template.innerHTML = `<div data-each-item="__KEY__"></div>`
  wrapper.appendChild(template)
  return template
}

function stubRecord(item: unknown, index: number): EachRecord {
  return { item, index, elements: [], bindings: [] }
}

describe('addNew', () => {
  it('is a no-op when template is null', () => {
    const wrapper = document.createElement('div')
    const state = freshState()
    state.records.set('a', stubRecord({ id: 'a' }, 0))

    addNew(wrapper, state, [{ id: 'a' }])

    expect(state.records.get('a')!.elements).toEqual([])
  })

  it('fills in elements for stub records from template clones', () => {
    const wrapper = document.createElement('div')
    const template = setupTemplate(wrapper)
    const state = freshState()
    state.template = template
    state.records.set('a', stubRecord({ id: 'a' }, 0))
    state.records.set('b', stubRecord({ id: 'b' }, 1))

    addNew(wrapper, state, [{ id: 'a' }, { id: 'b' }])

    expect(state.records.get('a')!.elements).toHaveLength(1)
    expect(state.records.get('b')!.elements).toHaveLength(1)
    expect(state.records.size).toBe(2)
  })

  it('wires each element via wireTree before applying bindings', () => {
    const wrapper = document.createElement('div')
    const template = setupTemplate(wrapper)
    const state = freshState()
    state.template = template
    state.records.set('a', stubRecord({ id: 'a' }, 0))

    addNew(wrapper, state, [{ id: 'a' }])

    expect(wireTree).toHaveBeenCalled()
  })

  it('is a no-op when template has no [data-each-item] elements', () => {
    const wrapper = document.createElement('div')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    // empty content — no [data-each-item] inside
    wrapper.appendChild(template)
    const state = freshState()
    state.template = template
    state.records.set('a', stubRecord({ id: 'a' }, 0))

    addNew(wrapper, state, [{ id: 'a' }])

    expect(state.records.get('a')!.elements).toEqual([])
  })

  it('applies bindings that were registered during wireTree', () => {
    const wrapper = document.createElement('div')
    const template = setupTemplate(wrapper)
    const state = freshState()
    state.template = template
    const apply = vi.fn()
    state.records.set('a', stubRecord({ id: 'a' }, 0))

    // Simulate wireTree registering a binding (normally done by wireText,
    // wireSetAttribute, wireModel during traversal)
    vi.mocked(wireTree).mockImplementation(() => {
      state.records.get('a')!.bindings.push({ field: 'name', apply })
    })

    addNew(wrapper, state, [{ id: 'a', name: 'Alice' }])

    expect(apply).toHaveBeenCalledWith('Alice')
  })

  it('inserts cloned elements before the template', () => {
    const wrapper = document.createElement('div')
    const template = setupTemplate(wrapper)
    const state = freshState()
    state.template = template
    state.records.set('a', stubRecord({ id: 'a' }, 0))

    addNew(wrapper, state, [{ id: 'a' }])

    // The clone should be inserted before the template (not after)
    const templateIdx = Array.from(wrapper.children).indexOf(template)
    const itemIdx = Array.from(wrapper.children).findIndex(
      (el) => el.getAttribute('data-each-item') === 'a',
    )
    expect(itemIdx).toBeGreaterThanOrEqual(0)
    expect(itemIdx).toBeLessThan(templateIdx)
  })

  it('handles an empty toAdd array (no-op)', () => {
    const wrapper = document.createElement('div')
    const template = setupTemplate(wrapper)
    const state = freshState()
    state.template = template

    addNew(wrapper, state, [])

    expect(wireTree).not.toHaveBeenCalled()
    expect(state.records.size).toBe(0)
  })

  it('does not create a record if the stub record is missing (defensive)', () => {
    // Invariant: scanAndUpdate always creates stubs before addNew runs.
    // If somehow the record is missing (test setup error), addNew should
    // not crash.
    const wrapper = document.createElement('div')
    const template = setupTemplate(wrapper)
    const state = freshState()
    state.template = template

    expect(() => addNew(wrapper, state, [{ id: 'a' }])).not.toThrow()
  })
})

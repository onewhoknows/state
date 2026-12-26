// @vitest-environment jsdom
// src/runtime/wire/wireEach/reconcileEachItems/addNew.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.mock('../../wireTree.ts', () => ({ wireTree: vi.fn() }))

import { addNew } from './addNew.ts'
import { wireTree } from '../../wireTree.ts'
import type { EachState } from '../../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
  vi.clearAllMocks()
})

function makeTemplate(innerHtml: string): HTMLTemplateElement {
  const t = document.createElement('template')
  t.setAttribute('data-each-template', '')
  t.innerHTML = innerHtml
  return t
}

function freshState(template: HTMLTemplateElement | null = null): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template,
    feEachItems: new Map(),
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
  }
}

describe('addNew', () => {
  it('is a no-op when state.template is null', () => {
    const wrapper = document.createElement('div')
    const state = freshState(null)

    addNew(wrapper, state, [{ id: 'a' }])

    expect(state.feEachItems.size).toBe(0)
  })

  it('appends new elements and updates state', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(template)
    addNew(wrapper, state, [{ id: 'a' }, { id: 'b' }])

    expect(state.feEachItems.size).toBe(2)
    expect(state.feEachItems.get('a')).toHaveLength(1)
    expect(state.lastItems.get('a')).toEqual({ id: 'a' })
    expect(state.itemsByKey!.get('a')).toEqual({ id: 'a' })
  })

  it('skips when template has no element children', () => {
    const wrapper = document.createElement('div')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    template.innerHTML = 'text only'
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(template)
    addNew(wrapper, state, [{ id: 'a' }])

    expect(state.feEachItems.size).toBe(0)
  })

  it('calls wireTree on each newly added element', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<dt data-each-item="__KEY__"></dt><dd data-each-item="__KEY__"></dd>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(template)
    addNew(wrapper, state, [{ id: 'a' }])

    expect(wireTree).toHaveBeenCalledTimes(2)
  })

  it('applies bindings registered for the new item', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const apply = vi.fn()
    const state = freshState(template)
    state.bindings.set('a', [{ field: 'name', apply }])

    addNew(wrapper, state, [{ id: 'a', name: 'Alice' }])

    expect(apply).toHaveBeenCalledWith('Alice')
  })

  it('skips bindings when none are registered for the new item', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(template)
    expect(() => addNew(wrapper, state, [{ id: 'a' }])).not.toThrow()
  })
})

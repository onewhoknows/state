// @vitest-environment jsdom
// src/runtime/wire/wireEach/addEachItems.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.mock('../wireTree.ts', () => ({ wireTree: vi.fn() }))

import { addEachItems } from './addEachItems.ts'
import { wireTree } from '../wireTree.ts'
import type { EachState } from '../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
  vi.clearAllMocks()
})

function freshState(feEachItems: Map<string, Element[]> = new Map(), template: HTMLTemplateElement | null = null): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template,
    feEachItems,
    bindings: new Map(),
    lastItems: new Map(),
  }
}

function makeTemplate(innerHtml: string): HTMLTemplateElement {
  const t = document.createElement('template')
  t.setAttribute('data-each-template', '')
  t.innerHTML = innerHtml
  return t
}

describe('addEachItems — basic', () => {
  it('adds new rows from template when keys are new', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"><span></span></div>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), template)
    addEachItems(wrapper, state, [{ id: 'a' }, { id: 'b' }])

    expect(state.feEachItems.get('a')).toHaveLength(1)
    expect(state.feEachItems.get('b')).toHaveLength(1)
    expect(wrapper.querySelector('[data-each-item="a"]')).not.toBeNull()
    expect(wrapper.querySelector('[data-each-item="b"]')).not.toBeNull()
  })

  it('inserts new rows before the template element', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), template)
    addEachItems(wrapper, state, [{ id: 'a' }])

    const children = Array.from(wrapper.children)
    expect(children[0]!.getAttribute('data-each-item')).toBe('a')
    expect(children[1]!.tagName).toBe('TEMPLATE')
  })

  it('skips keys already in state.eachItems', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)

    const existingRow = document.createElement('div')
    existingRow.setAttribute('data-each-item', 'a')
    wrapper.appendChild(existingRow)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [existingRow]]]), template)
    addEachItems(wrapper, state, [{ id: 'a' }])

    expect(wrapper.querySelectorAll('[data-each-item="a"]')).toHaveLength(1)
  })

  it('skips when state.template is null', () => {
    const wrapper = document.createElement('div')
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), null)
    addEachItems(wrapper, state, [{ id: 'a' }])

    expect(state.feEachItems.size).toBe(0)
    expect(wrapper.children).toHaveLength(0)
  })

  it('skips when cloned template produces no elements', () => {
    const wrapper = document.createElement('div')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    template.innerHTML = 'just text'
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), template)
    addEachItems(wrapper, state, [{ id: 'a' }])

    expect(state.feEachItems.size).toBe(0)
  })

  it('calls wireTree for each cloned element', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<dt data-each-item="__KEY__"></dt><dd data-each-item="__KEY__"></dd>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), template)
    addEachItems(wrapper, state, [{ id: 'a' }])

    // Two elements per row → wireTree called twice
    expect(wireTree).toHaveBeenCalledTimes(2)
  })
})

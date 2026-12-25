// @vitest-environment jsdom

// src/runtime/wire/wireEach/reorderEachItems.test.ts

import type { EachState } from '../../eachState.ts'
import { reorderEachItems } from './reorderEachItems.ts'
import { describe, it, expect, beforeEach } from 'vitest'


beforeEach(() => {
  document.body.innerHTML = ''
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

function makeTemplate(): HTMLTemplateElement {
  const t = document.createElement('template')
  t.setAttribute('data-each-template', '')
  return t
}

describe('reorderEachItems', () => {
  it('reorders elements to match newList order', () => {
    const wrapper = document.createElement('div')
    const rowA = document.createElement('div')
    rowA.setAttribute('data-each-item', 'a')
    const rowB = document.createElement('div')
    rowB.setAttribute('data-each-item', 'b')
    const template = makeTemplate()

    // Initial order: a, b, template
    wrapper.appendChild(rowA)
    wrapper.appendChild(rowB)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [rowA]], ['b', [rowB]]]), template)
    reorderEachItems(wrapper, state, [{ id: 'b' }, { id: 'a' }])

    const children = Array.from(wrapper.children)
    expect(children[0]!.getAttribute('data-each-item')).toBe('b')
    expect(children[1]!.getAttribute('data-each-item')).toBe('a')
  })

  it('skips when state.template is null', () => {
    const wrapper = document.createElement('div')
    const rowA = document.createElement('div')
    rowA.setAttribute('data-each-item', 'a')
    wrapper.appendChild(rowA)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [rowA]]]), null)
    expect(() => reorderEachItems(wrapper, state, [{ id: 'a' }])).not.toThrow()
  })

  it('skips elements not found in state.eachItems', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate()
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), template)
    // item in newList but not in state.eachItems (shouldn't happen if addEachItems ran first)
    expect(() => reorderEachItems(wrapper, state, [{ id: 'unknown' }])).not.toThrow()
  })

  it('handles multiple elements per key (fragment rows)', () => {
    const wrapper = document.createElement('div')
    const dt = document.createElement('dt')
    dt.setAttribute('data-each-item', 'a')
    const dd = document.createElement('dd')
    dd.setAttribute('data-each-item', 'a')
    const template = makeTemplate()

    wrapper.appendChild(dt)
    wrapper.appendChild(dd)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [dt, dd]]]), template)
    reorderEachItems(wrapper, state, [{ id: 'a' }])

    // Both elements remain before the template
    const children = Array.from(wrapper.children)
    expect(children[0]).toBe(dt)
    expect(children[1]).toBe(dd)
    expect(children[2]).toBe(template)
  })
})

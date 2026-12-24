// @vitest-environment jsdom
// src/runtime/wire/wireEach/reorderRows.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { reorderRows } from './reorderRows.ts'
import type { EachState } from '../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

function freshState(rows: Map<string, Element[]> = new Map(), template: HTMLTemplateElement | null = null): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template,
    rows,
    bindings: new Map(),
    lastItems: new Map(),
  }
}

function makeTemplate(): HTMLTemplateElement {
  const t = document.createElement('template')
  t.setAttribute('data-each-template', '')
  return t
}

describe('reorderRows', () => {
  it('reorders elements to match newList order', () => {
    const wrapper = document.createElement('div')
    const rowA = document.createElement('div')
    rowA.setAttribute('data-each-row', 'a')
    const rowB = document.createElement('div')
    rowB.setAttribute('data-each-row', 'b')
    const template = makeTemplate()

    // Initial order: a, b, template
    wrapper.appendChild(rowA)
    wrapper.appendChild(rowB)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [rowA]], ['b', [rowB]]]), template)
    reorderRows(wrapper, state, [{ id: 'b' }, { id: 'a' }])

    const children = Array.from(wrapper.children)
    expect(children[0]!.getAttribute('data-each-row')).toBe('b')
    expect(children[1]!.getAttribute('data-each-row')).toBe('a')
  })

  it('skips when state.template is null', () => {
    const wrapper = document.createElement('div')
    const rowA = document.createElement('div')
    rowA.setAttribute('data-each-row', 'a')
    wrapper.appendChild(rowA)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [rowA]]]), null)
    expect(() => reorderRows(wrapper, state, [{ id: 'a' }])).not.toThrow()
  })

  it('skips elements not found in state.rows', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate()
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), template)
    // item in newList but not in state.rows (shouldn't happen if addRows ran first)
    expect(() => reorderRows(wrapper, state, [{ id: 'unknown' }])).not.toThrow()
  })

  it('handles multiple elements per key (fragment rows)', () => {
    const wrapper = document.createElement('div')
    const dt = document.createElement('dt')
    dt.setAttribute('data-each-row', 'a')
    const dd = document.createElement('dd')
    dd.setAttribute('data-each-row', 'a')
    const template = makeTemplate()

    wrapper.appendChild(dt)
    wrapper.appendChild(dd)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [dt, dd]]]), template)
    reorderRows(wrapper, state, [{ id: 'a' }])

    // Both elements remain before the template
    const children = Array.from(wrapper.children)
    expect(children[0]).toBe(dt)
    expect(children[1]).toBe(dd)
    expect(children[2]).toBe(template)
  })
})

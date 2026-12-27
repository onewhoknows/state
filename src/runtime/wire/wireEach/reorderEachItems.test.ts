// @vitest-environment jsdom
// src/runtime/wire/wireEach/reorderEachItems.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { reorderEachItems } from './reorderEachItems.ts'
import type { EachState } from '../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

function freshState(
  feEachItems: Map<string, Element[]> = new Map(),
  template: HTMLTemplateElement | null = null,
): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template,
    children: feEachItems,
    bindings: new Map(),
    lastItems: new Map(),
  }
}

function makeTemplate(): HTMLTemplateElement {
  const t = document.createElement('template')
  t.setAttribute('data-each-template', '')
  return t
}

function makeItem(key: string): Element {
  const el = document.createElement('div')
  el.setAttribute('data-each-item', key)
  return el
}

// ─── skip when order unchanged (the optimization) ────────────────────

describe('reorderEachItems — skips DOM mutations when order is unchanged', () => {
  it('does not call insertBefore when order already matches', () => {
    const wrapper = document.createElement('div')
    const a = makeItem('a')
    const b = makeItem('b')
    const c = makeItem('c')
    const template = makeTemplate()

    wrapper.appendChild(a)
    wrapper.appendChild(b)
    wrapper.appendChild(c)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(
      new Map([['a', [a]], ['b', [b]], ['c', [c]]]),
      template,
    )

    const spy = vi.spyOn(wrapper, 'insertBefore')
    reorderEachItems(wrapper, state, [{ id: 'a' }, { id: 'b' }, { id: 'c' }])

    expect(spy).not.toHaveBeenCalled()
  })

  it('does not call insertBefore when fragment-each-item order is unchanged', () => {
    const wrapper = document.createElement('div')
    const a1 = makeItem('a')
    const a2 = makeItem('a')
    const b1 = makeItem('b')
    const b2 = makeItem('b')
    const template = makeTemplate()

    wrapper.appendChild(a1)
    wrapper.appendChild(a2)
    wrapper.appendChild(b1)
    wrapper.appendChild(b2)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(
      new Map([['a', [a1, a2]], ['b', [b1, b2]]]),
      template,
    )

    const spy = vi.spyOn(wrapper, 'insertBefore')
    reorderEachItems(wrapper, state, [{ id: 'a' }, { id: 'b' }])

    expect(spy).not.toHaveBeenCalled()
  })

  it('single-item list — no insertBefore when already positioned', () => {
    const wrapper = document.createElement('div')
    const a = makeItem('a')
    const template = makeTemplate()

    wrapper.appendChild(a)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [a]]]), template)
    const spy = vi.spyOn(wrapper, 'insertBefore')

    reorderEachItems(wrapper, state, [{ id: 'a' }])

    expect(spy).not.toHaveBeenCalled()
  })

  it('empty list — no insertBefore', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate()
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), template)
    const spy = vi.spyOn(wrapper, 'insertBefore')

    reorderEachItems(wrapper, state, [])

    expect(spy).not.toHaveBeenCalled()
  })
})

// ─── reorders correctly when needed ──────────────────────────────────

describe('reorderEachItems — reorders when order changed', () => {
  it('swaps two items', () => {
    const wrapper = document.createElement('div')
    const a = makeItem('a')
    const b = makeItem('b')
    const template = makeTemplate()

    wrapper.appendChild(a)
    wrapper.appendChild(b)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [a]], ['b', [b]]]), template)
    reorderEachItems(wrapper, state, [{ id: 'b' }, { id: 'a' }])

    const children = Array.from(wrapper.children)
    expect(children[0]).toBe(b)
    expect(children[1]).toBe(a)
    expect(children[2]).toBe(template)
  })

  it('moves the last item to the front', () => {
    const wrapper = document.createElement('div')
    const a = makeItem('a')
    const b = makeItem('b')
    const c = makeItem('c')
    const template = makeTemplate()

    wrapper.appendChild(a)
    wrapper.appendChild(b)
    wrapper.appendChild(c)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(
      new Map([['a', [a]], ['b', [b]], ['c', [c]]]),
      template,
    )
    reorderEachItems(wrapper, state, [{ id: 'c' }, { id: 'a' }, { id: 'b' }])

    const children = Array.from(wrapper.children)
    expect(children[0]).toBe(c)
    expect(children[1]).toBe(a)
    expect(children[2]).toBe(b)
  })

  it('moves the first item to the end', () => {
    const wrapper = document.createElement('div')
    const a = makeItem('a')
    const b = makeItem('b')
    const c = makeItem('c')
    const template = makeTemplate()

    wrapper.appendChild(a)
    wrapper.appendChild(b)
    wrapper.appendChild(c)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(
      new Map([['a', [a]], ['b', [b]], ['c', [c]]]),
      template,
    )
    reorderEachItems(wrapper, state, [{ id: 'b' }, { id: 'c' }, { id: 'a' }])

    const children = Array.from(wrapper.children)
    expect(children[0]).toBe(b)
    expect(children[1]).toBe(c)
    expect(children[2]).toBe(a)
  })

  it('moves only the minimum necessary elements', () => {
    const wrapper = document.createElement('div')
    const a = makeItem('a')
    const b = makeItem('b')
    const c = makeItem('c')
    const template = makeTemplate()

    wrapper.appendChild(a)
    wrapper.appendChild(b)
    wrapper.appendChild(c)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(
      new Map([['a', [a]], ['b', [b]], ['c', [c]]]),
      template,
    )

    // Swap only a and b — c stays at the end
    const spy = vi.spyOn(wrapper, 'insertBefore')
    reorderEachItems(wrapper, state, [{ id: 'b' }, { id: 'a' }, { id: 'c' }])

    // Only one insertBefore needed — a moves before c (c already before template)
    // Wait — let me trace:
    // DOM: [a, b, c, template]. Expected: [b, a, c].
    // i=2: c, next=template ✓ skip
    // i=1: a, next=c. a.nextElementSibling = b (not c). insertBefore(a, c) → [b, a, c, template]
    // i=0: b, next=a. b.nextElementSibling = a ✓ skip
    // Total: 1 insertBefore
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('handles fragment children (multiple elements per item)', () => {
    const wrapper = document.createElement('div')
    const a1 = makeItem('a')
    const a2 = makeItem('a')
    const b1 = makeItem('b')
    const b2 = makeItem('b')
    const template = makeTemplate()

    wrapper.appendChild(a1)
    wrapper.appendChild(a2)
    wrapper.appendChild(b1)
    wrapper.appendChild(b2)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(
      new Map([['a', [a1, a2]], ['b', [b1, b2]]]),
      template,
    )
    reorderEachItems(wrapper, state, [{ id: 'b' }, { id: 'a' }])

    const children = Array.from(wrapper.children)
    expect(children[0]).toBe(b1)
    expect(children[1]).toBe(b2)
    expect(children[2]).toBe(a1)
    expect(children[3]).toBe(a2)
  })
})

// ─── edge cases ──────────────────────────────────────────────────────

describe('reorderEachItems — edge cases', () => {
  it('skips when state.template is null', () => {
    const wrapper = document.createElement('div')
    const a = makeItem('a')
    wrapper.appendChild(a)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [a]]]), null)
    expect(() => reorderEachItems(wrapper, state, [{ id: 'a' }])).not.toThrow()
  })

  it('skips items not in state.feEachItems', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate()
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), template)
    expect(() => reorderEachItems(wrapper, state, [{ id: 'unknown' }])).not.toThrow()
  })
})

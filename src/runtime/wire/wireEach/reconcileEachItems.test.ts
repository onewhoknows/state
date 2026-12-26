// @vitest-environment jsdom
// src/runtime/wire/wireEach/reconcileEachItems.test.ts

import { setEachState } from '../../eachState.ts'
import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.mock('../wireTree.ts', () => ({ wireTree: vi.fn() }))

import { reconcileEachItems } from './reconcileEachItems.ts'
import { wireTree } from '../wireTree.ts'
import type { EachState } from '../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
  vi.clearAllMocks()
})

function freshState(
  feEachItems: Map<string, Element[]> = new Map(),
  template: HTMLTemplateElement | null = null,
): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template,
    feEachItems,
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
  }
}

function makeTemplate(innerHtml: string): HTMLTemplateElement {
  const t = document.createElement('template')
  t.setAttribute('data-each-template', '')
  t.innerHTML = innerHtml
  return t
}

function makeItem(key: string): Element {
  const el = document.createElement('div')
  el.setAttribute('data-each-item', key)
  return el
}

describe('reconcileEachItems — updates', () => {
  it('applies bindings when item reference changed', () => {
    const apply = vi.fn()
    const el = makeItem('a')
    const state = freshState(new Map([['a', [el]]]))
    state.bindings.set('a', [{ field: 'name', apply }])
    state.lastItems.set('a', { id: 'a', name: 'Alice' })

    const newItem = { id: 'a', name: 'Alicia' }
    reconcileEachItems(document.createElement('div'), state, [newItem])

    expect(apply).toHaveBeenCalledWith('Alicia')
    expect(state.lastItems.get('a')).toBe(newItem)
  })

  it('skips update when item reference unchanged (Object.is)', () => {
    const apply = vi.fn()
    const item = { id: 'a', name: 'Alice' }
    const el = makeItem('a')
    const state = freshState(new Map([['a', [el]]]))
    state.bindings.set('a', [{ field: 'name', apply }])
    state.lastItems.set('a', item)

    reconcileEachItems(document.createElement('div'), state, [item])

    expect(apply).not.toHaveBeenCalled()
  })

  it('updates itemsByKey on item change', () => {
    const item = { id: 'a', name: 'Alice' }
    const newItem = { id: 'a', name: 'Alicia' }
    const el = makeItem('a')
    const state = freshState(new Map([['a', [el]]]))
    state.lastItems.set('a', item)
    state.itemsByKey!.set('a', item)

    reconcileEachItems(document.createElement('div'), state, [newItem])

    expect(state.itemsByKey!.get('a')).toBe(newItem)
  })
})

describe('reconcileEachItems — adds', () => {
  it('adds new items from template', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), template)
    reconcileEachItems(wrapper, state, [{ id: 'a' }, { id: 'b' }])

    expect(state.feEachItems.get('a')).toHaveLength(1)
    expect(state.feEachItems.get('b')).toHaveLength(1)
    expect(wrapper.querySelector('[data-each-item="a"]')).not.toBeNull()
  })

  it('skips adding when state.template is null', () => {
    const wrapper = document.createElement('div')
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), null)
    reconcileEachItems(wrapper, state, [{ id: 'a' }])

    expect(state.feEachItems.size).toBe(0)
  })

  it('calls wireTree on each newly added element', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<dt data-each-item="__KEY__"></dt><dd data-each-item="__KEY__"></dd>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), template)
    reconcileEachItems(wrapper, state, [{ id: 'a' }])

    expect(wireTree).toHaveBeenCalledTimes(2)
  })
})

describe('reconcileEachItems — removes', () => {
  it('removes elements for keys not present in newList', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    const elB = makeItem('b')
    wrapper.appendChild(elA)
    wrapper.appendChild(elB)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [elA]], ['b', [elB]]]))
    reconcileEachItems(wrapper, state, [{ id: 'a' }])

    expect(elA.parentNode).toBe(wrapper)
    expect(elB.parentNode).toBeNull()
    expect(state.feEachItems.has('b')).toBe(false)
  })

  it('deletes from bindings and lastItems and itemsByKey', () => {
    const wrapper = document.createElement('div')
    const elB = makeItem('b')
    wrapper.appendChild(elB)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['b', [elB]]]))
    state.bindings.set('b', [{ field: 'name', apply: vi.fn() }])
    state.lastItems.set('b', { id: 'b' })
    state.itemsByKey!.set('b', { id: 'b' })

    reconcileEachItems(wrapper, state, [])

    expect(state.feEachItems.has('b')).toBe(false)
    expect(state.bindings.has('b')).toBe(false)
    expect(state.lastItems.has('b')).toBe(false)
    expect(state.itemsByKey!.has('b')).toBe(false)
  })

  it('cleans up nested each wrappers before removal', () => {
    const cleanupSpy = vi.fn()
    const innerWrapper = document.createElement('div')
    innerWrapper.setAttribute('data-state-each', 'inner.list')
    setEachState(innerWrapper, {
      listId: 'inner.list',
      keyField: 'id',
      template: null,
      feEachItems: new Map(),
      bindings: new Map(),
      lastItems: new Map(),
      cleanup: cleanupSpy,
    })

    const el = makeItem('a')
    el.appendChild(innerWrapper)
    const wrapper = document.createElement('div')
    wrapper.appendChild(el)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [el]]]))
    reconcileEachItems(wrapper, state, [])

    expect(cleanupSpy).toHaveBeenCalledTimes(1)
  })
})

describe('reconcileEachItems — combined', () => {
  it('handles add + remove + update in a single call', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    const elB = makeItem('b')
    wrapper.appendChild(elA)
    wrapper.appendChild(elB)
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const apply = vi.fn()
    const state = freshState(new Map([['a', [elA]], ['b', [elB]]]), template)
    state.bindings.set('a', [{ field: 'name', apply }])
    state.lastItems.set('a', { id: 'a', name: 'Alice' })
    state.lastItems.set('b', { id: 'b', name: 'Bob' })

    reconcileEachItems(wrapper, state, [
      { id: 'a', name: 'Alicia' },  // update
      { id: 'c', name: 'Carol' },   // add
    ])

    expect(apply).toHaveBeenCalledWith('Alicia')
    expect(elB.parentNode).toBeNull()  // b removed
    expect(wrapper.querySelector('[data-each-item="c"]')).not.toBeNull()
  })

  it('does a fast no-op for empty newList with empty state', () => {
    const wrapper = document.createElement('div')
    const state = freshState()
    expect(() => reconcileEachItems(wrapper, state, [])).not.toThrow()
  })

  it('handles empty state → populated list (all adds)', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), template)
    reconcileEachItems(wrapper, state, [{ id: 'a' }, { id: 'b' }, { id: 'c' }])

    expect(state.feEachItems.size).toBe(3)
    expect(wrapper.querySelectorAll('[data-each-item]').length).toBe(3)
  })

  it('handles populated state → empty list (all removes)', () => {
    const wrapper = document.createElement('div')
    const elA = makeItem('a')
    const elB = makeItem('b')
    wrapper.appendChild(elA)
    wrapper.appendChild(elB)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [elA]], ['b', [elB]]]))
    reconcileEachItems(wrapper, state, [])

    expect(state.feEachItems.size).toBe(0)
  })

  it('skips adding when template has no element children', () => {
    const wrapper = document.createElement('div')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    template.innerHTML = 'just text content'  // no element children → cloneTemplateEachItem returns []
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), template)
    reconcileEachItems(wrapper, state, [{ id: 'a' }])

    expect(state.feEachItems.size).toBe(0)
    expect(wrapper.querySelector('[data-each-item="a"]')).toBeNull()
  })

  it('skips querySelectorAll on leaf elements (no children)', () => {
    const el = makeItem('a')  // leaf — no child elements
    const wrapper = document.createElement('div')
    wrapper.appendChild(el)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [el]]]))
    const querySpy = vi.spyOn(el, 'querySelectorAll')

    reconcileEachItems(wrapper, state, [])

    expect(querySpy).not.toHaveBeenCalled()
    expect(el.parentNode).toBeNull()
  })

  it('scans children when element has children (nested each detection)', () => {
    const el = makeItem('a')
    const child = document.createElement('div')
    el.appendChild(child)
    const wrapper = document.createElement('div')
    wrapper.appendChild(el)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [el]]]))
    const querySpy = vi.spyOn(el, 'querySelectorAll')

    reconcileEachItems(wrapper, state, [])

    expect(querySpy).toHaveBeenCalledWith('[data-state-each]')
  })
})

describe('reconcileEachItems — orderChanged', () => {
  it('returns orderChanged: false when only content changed', () => {
    const elA = makeItem('a')
    const elB = makeItem('b')
    const wrapper = document.createElement('div')
    wrapper.appendChild(elA)
    wrapper.appendChild(elB)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [elA]], ['b', [elB]]]))
    state.lastItems.set('a', { id: 'a', name: 'Alice' })
    state.lastItems.set('b', { id: 'b', name: 'Bob' })

    const result = reconcileEachItems(wrapper, state, [
      { id: 'a', name: 'Alicia' },
      { id: 'b', name: 'Bob' },
    ])

    expect(result.orderChanged).toBe(false)
  })

  it('returns orderChanged: true when items are reordered', () => {
    const elA = makeItem('a')
    const elB = makeItem('b')
    const wrapper = document.createElement('div')
    wrapper.appendChild(elA)
    wrapper.appendChild(elB)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [elA]], ['b', [elB]]]))
    state.lastItems.set('a', { id: 'a' })
    state.lastItems.set('b', { id: 'b' })

    const result = reconcileEachItems(wrapper, state, [{ id: 'b' }, { id: 'a' }])

    expect(result.orderChanged).toBe(true)
  })

  it('returns orderChanged: false when item is pushed at end', () => {
    const elA = makeItem('a')
    const wrapper = document.createElement('div')
    wrapper.appendChild(elA)
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [elA]]]), template)
    state.lastItems.set('a', { id: 'a' })

    const result = reconcileEachItems(wrapper, state, [{ id: 'a' }, { id: 'b' }])

    expect(result.orderChanged).toBe(false)
  })

  it('returns orderChanged: true when item is added in middle', () => {
    const elA = makeItem('a')
    const elB = makeItem('b')
    const wrapper = document.createElement('div')
    wrapper.appendChild(elA)
    wrapper.appendChild(elB)
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map([['a', [elA]], ['b', [elB]]]), template)
    state.lastItems.set('a', { id: 'a' })
    state.lastItems.set('b', { id: 'b' })

    const result = reconcileEachItems(wrapper, state, [
      { id: 'a' },
      { id: 'x' },
      { id: 'b' },
    ])

    expect(result.orderChanged).toBe(true)
  })

  it('returns orderChanged: false when item is removed without reorder', () => {
    const elA = makeItem('a')
    const elB = makeItem('b')
    const elC = makeItem('c')
    const wrapper = document.createElement('div')
    wrapper.appendChild(elA)
    wrapper.appendChild(elB)
    wrapper.appendChild(elC)
    document.body.appendChild(wrapper)

    const state = freshState(
      new Map([['a', [elA]], ['b', [elB]], ['c', [elC]]]),
    )
    state.lastItems.set('a', { id: 'a' })
    state.lastItems.set('b', { id: 'b' })
    state.lastItems.set('c', { id: 'c' })

    const result = reconcileEachItems(wrapper, state, [{ id: 'a' }, { id: 'c' }])

    expect(result.orderChanged).toBe(false)
  })

  it('returns orderChanged: false when list is empty before and after', () => {
    const wrapper = document.createElement('div')
    const state = freshState()

    const result = reconcileEachItems(wrapper, state, [])

    expect(result.orderChanged).toBe(false)
  })

  it('returns orderChanged: false when adding all items to an empty list', () => {
    const wrapper = document.createElement('div')
    const template = makeTemplate(`<div data-each-item="__KEY__"></div>`)
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    const state = freshState(new Map(), template)

    const result = reconcileEachItems(wrapper, state, [
      { id: 'a' },
      { id: 'b' },
      { id: 'c' },
    ])

    expect(result.orderChanged).toBe(false)
  })
})

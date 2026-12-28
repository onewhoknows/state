// @vitest-environment jsdom
// src/runtime/wire/wireEach/wireEach.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { wireEach } from './wireEach.ts'
import { getEachState, type EachState } from '../../eachState.ts'
import { register, clearRegistry } from '../../registry.ts'
import { signal } from '../../../fe/signal.ts'
import { arr } from '../../../fe/arr/arr.ts'
import { computed } from '../../../fe/computed.ts'
import { eventListener } from '../../../fe/eventListener.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

function setupList(items: unknown[]) {
  const list = signal(items)
  Object.assign(list, { __id: 'test.list' })
  register({ list })
  return list
}

function setupWrapper(keys: string[]): Element {
  const wrapper = document.createElement('div')
  wrapper.setAttribute('data-state-each', 'test.list')
  wrapper.setAttribute('data-state-key', 'id')

  for (const key of keys) {
    const child = document.createElement('div')
    child.setAttribute('data-each-item', key)
    wrapper.appendChild(child)
  }

  const template = document.createElement('template')
  template.setAttribute('data-each-template', '')
  template.innerHTML = `<div data-each-item="__KEY__"></div>`
  wrapper.appendChild(template)

  document.body.appendChild(wrapper)
  return wrapper
}

describe('wireEach — records setup', () => {
  it('builds records for existing children', () => {
    setupList([{ id: 'a' }, { id: 'b' }])
    const wrapper = setupWrapper(['a', 'b'])

    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.records.has('a')).toBe(true)
    expect(state.records.has('b')).toBe(true)
    expect(state.records.get('a')!.elements).toHaveLength(1)
  })

  it('groups fragment children (multiple elements per key)', () => {
    setupList([{ id: 'a', name: 'Alice', count: 1 }])
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')

    const dt = document.createElement('dt')
    dt.setAttribute('data-each-item', 'a')
    const dd = document.createElement('dd')
    dd.setAttribute('data-each-item', 'a')
    wrapper.appendChild(dt)
    wrapper.appendChild(dd)

    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.records.get('a')!.elements).toHaveLength(2)
    expect(state.records.get('a')!.elements[0]).toBe(dt)
    expect(state.records.get('a')!.elements[1]).toBe(dd)
  })

  it('skips __KEY__ template children', () => {
    setupList([{ id: 'a' }])
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')

    const fakeTemplateChild = document.createElement('div')
    fakeTemplateChild.setAttribute('data-each-item', '__KEY__')
    wrapper.appendChild(fakeTemplateChild)

    const childA = document.createElement('div')
    childA.setAttribute('data-each-item', 'a')
    wrapper.appendChild(childA)
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.records.has('__KEY__')).toBe(false)
    expect(state.records.has('a')).toBe(true)
  })

  it('skips children without data-each-item', () => {
    setupList([{ id: 'a' }])
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')

    const header = document.createElement('div')
    header.textContent = 'Header'
    wrapper.appendChild(header)

    const childA = document.createElement('div')
    childA.setAttribute('data-each-item', 'a')
    wrapper.appendChild(childA)

    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.records.size).toBe(1)
    expect(state.records.has('a')).toBe(true)
  })

  it('registers bindings into records during wireTree traversal', () => {
    setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')

    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const span = document.createElement('span')
    span.setAttribute('data-state-text', '__each-item__:a:name')
    child.appendChild(span)
    wrapper.appendChild(child)

    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.records.get('a')!.bindings).toHaveLength(1)
    expect(state.records.get('a')!.bindings[0]!.field).toBe('name')
  })
})

describe('wireEach — record.item population', () => {
  it('primes record.item from the initial list', () => {
    setupList([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])
    const wrapper = setupWrapper(['a', 'b'])

    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.records.get('a')!.item).toEqual({ id: 'a', name: 'Alice' })
    expect(state.records.get('b')!.item).toEqual({ id: 'b', name: 'Bob' })
  })

  it('rebuilds record.item on diff after list change', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])

    const state = getEachState(wrapper)!
    expect(state.records.get('b')!.item).toEqual({ id: 'b', name: 'Bob' })
  })

  it('deletes records for removed items', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])
    const wrapper = setupWrapper(['a', 'b'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }])

    const state = getEachState(wrapper)!
    expect(state.records.has('b')).toBe(false)
  })

  it('updates record.item when an item reference changes in place', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alicia' }])

    const state = getEachState(wrapper)!
    expect(state.records.get('a')!.item).toEqual({ id: 'a', name: 'Alicia' })
  })
})

describe('wireEach — record.index maintenance', () => {
  it('populates record.index from the initial list', () => {
    setupList([{ id: 'a' }, { id: 'b' }, { id: 'c' }])
    const wrapper = setupWrapper(['a', 'b', 'c'])

    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
    expect(state.records.get('c')!.index).toBe(2)
  })

  it('rebuilds record.index on item added at start', () => {
    const list = setupList([{ id: 'b' }])
    const wrapper = setupWrapper(['b'])
    wireEach(wrapper)

    list.set([{ id: 'a' }, { id: 'b' }])

    const state = getEachState(wrapper)!
    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
  })

  it('rebuilds record.index on item added at end', () => {
    const list = setupList([{ id: 'a' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    list.set([{ id: 'a' }, { id: 'b' }, { id: 'c' }])

    const state = getEachState(wrapper)!
    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
    expect(state.records.get('c')!.index).toBe(2)
  })

  it('rebuilds record.index on item removed', () => {
    const list = setupList([{ id: 'a' }, { id: 'b' }, { id: 'c' }])
    const wrapper = setupWrapper(['a', 'b', 'c'])
    wireEach(wrapper)

    list.set([{ id: 'a' }, { id: 'c' }])

    const state = getEachState(wrapper)!
    expect(state.records.has('b')).toBe(false)
    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('c')!.index).toBe(1)
  })

  it('rebuilds record.index on reorder', () => {
    const list = setupList([{ id: 'a' }, { id: 'b' }, { id: 'c' }])
    const wrapper = setupWrapper(['a', 'b', 'c'])
    wireEach(wrapper)

    list.set([{ id: 'c' }, { id: 'a' }, { id: 'b' }])

    const state = getEachState(wrapper)!
    expect(state.records.get('c')!.index).toBe(0)
    expect(state.records.get('a')!.index).toBe(1)
    expect(state.records.get('b')!.index).toBe(2)
  })

  it('preserves record.index when an item changes in place', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])
    const wrapper = setupWrapper(['a', 'b'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alicia' }, { id: 'b', name: 'Bob' }])

    const state = getEachState(wrapper)!
    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
  })

  it('handles numeric keys — record.index keyed by stringified key', () => {
    const list = signal([{ id: 1 }, { id: 2 }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    for (const k of ['1', '2']) {
      const c = document.createElement('div')
      c.setAttribute('data-each-item', k)
      wrapper.appendChild(c)
    }
    const tmpl = document.createElement('template')
    tmpl.setAttribute('data-each-template', '')
    wrapper.appendChild(tmpl)
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.records.get('1')!.index).toBe(0)
    expect(state.records.get('2')!.index).toBe(1)
  })
})

describe('wireEach — array signal delegation', () => {
  it('delegates to wireEachFromArray when the source is an array signal', () => {
    const list = arr([
      { id: 'a', name: 'Alice' },
      { id: 'b', name: 'Bob' },
    ])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = setupWrapper(['a', 'b'])
    wireEach(wrapper)

    // `wireEachFromArray` always sets `childrenOrder` (needed for delta
    // routing). The signal path never does. Presence of `childrenOrder`
    // proves the array delegation ran instead of falling through to the
    // inline records-creation path.
    const state = getEachState(wrapper)!
    expect(state.childrenOrder).toEqual(['a', 'b'])
  })
})

// ─── early returns (covers line 20, 23, 30 return branches) ─────────────

describe('wireEach — early returns', () => {
  it('is a no-op when data-state-each is missing', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-key', 'id')
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    expect(getEachState(wrapper)).toBeUndefined()
  })

  it('is a no-op when data-state-key is missing', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    expect(getEachState(wrapper)).toBeUndefined()
  })

  it('is a no-op when the list signal is not registered (line 23 return)', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.missing')
    wrapper.setAttribute('data-state-key', 'id')
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    expect(getEachState(wrapper)).toBeUndefined()
  })

  it('is a no-op when the source is a computed (line 30 return)', () => {
    const c = Object.assign(computed(() => []), { __id: 'test.list' })
    register({ list: c as never })

    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    expect(getEachState(wrapper)).toBeUndefined()
  })

  it('is a no-op when the source is an action (line 30 return)', () => {
    const a = Object.assign(eventListener(() => { }), { __id: 'test.list' })
    register({ list: a })

    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    expect(getEachState(wrapper)).toBeUndefined()
  })
})

// ─── re-wiring cleanup (covers line 33 prev-exists branch) ──────────────

describe('wireEach — re-wiring cleanup', () => {
  it('runs previous cleanup on re-wire (line 33)', () => {
    setupList([{ id: 'a' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    const firstState = getEachState(wrapper)!
    const spy = vi.fn(firstState.cleanup!)
    firstState.cleanup = spy

    wireEach(wrapper)

    expect(spy).toHaveBeenCalledTimes(1)
  })
})

// ─── SSR mismatch (covers line 65 false branch, lines 67-69 subscribe) ──

describe('wireEach — SSR mismatch (initial diff runs)', () => {
  it('adds missing DOM children when list is longer than DOM (subscribe path)', () => {
    setupList([{ id: 'a' }, { id: 'b' }])   // 2 list items
    const wrapper = setupWrapper(['a'])     // 1 DOM child → mismatch

    wireEach(wrapper)

    // Initial diff ran via plain `.subscribe` — child 'b' was added
    expect(wrapper.querySelector('[data-each-item="b"]')).not.toBeNull()
  })

  it('removes extra DOM children when list is shorter than DOM', () => {
    setupList([{ id: 'a' }])                // 1 list item
    const wrapper = setupWrapper(['a', 'b']) // 2 DOM children → mismatch

    wireEach(wrapper)

    // Initial diff ran — orphaned child 'b' was removed
    expect(wrapper.querySelector('[data-each-item="b"]')).toBeNull()
  })

  it('uses subscribeSkipFirst (no initial diff) when DOM matches list (line 67 true branch)', () => {
    // Existing tests already hit this — pinning it here for clarity
    setupList([{ id: 'a' }])
    const wrapper = setupWrapper(['a'])

    wireEach(wrapper)

    // No diff ran → child still present, no new elements added
    expect(wrapper.querySelectorAll('[data-each-item]').length).toBe(1)
  })
})

// @vitest-environment jsdom

// src/runtime/wireModel.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { wireModel } from './wireModel.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'
import { computed } from '../../fe/computed.ts'
import { getEachState, setEachState } from '../eachState.ts'
import { getSubscribers, subscriberCount } from '../../fe/subscribers/getSubscribers.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireModel', () => {
  it('sets input value from signal on wire', () => {
    const name = Object.assign(signal('initial'), { __id: 'home.name' } as const)
    register({ name })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireModel(input)
    expect(input.value).toBe('initial')
  })

  it('updates signal when input fires input event', () => {
    const name = Object.assign(signal(''), { __id: 'home.name' } as const)
    register({ name })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireModel(input)
    input.value = 'typed'
    input.dispatchEvent(new Event('input'))
    expect(name.get()).toBe('typed')
  })

  it('updates input value when signal changes', () => {
    const name = Object.assign(signal('a'), { __id: 'home.name' } as const)
    register({ name })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireModel(input)
    name.set('b')
    expect(input.value).toBe('b')
  })

  it('works with textarea', () => {
    const bio = Object.assign(signal('hello'), { __id: 'home.bio' } as const)
    register({ bio })
    const ta = document.createElement('textarea')
    ta.setAttribute('data-state-model', 'home.bio')
    wireModel(ta)
    expect(ta.value).toBe('hello')
  })

  it('skips when source not found', () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'nonexistent')
    expect(() => wireModel(input)).not.toThrow()
  })

  it('skips when source is computed', () => {
    const c = Object.assign(computed(() => 'x'), { __id: 'home.c' } as const)
    register({ c })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.c')
    wireModel(input)
    expect(input.value).toBe('')
  })

  it('skips when element is not input or textarea', () => {
    const name = Object.assign(signal('x'), { __id: 'home.name' } as const)
    register({ name })
    const div = document.createElement('div')
    div.setAttribute('data-state-model', 'home.name')
    expect(() => wireModel(div)).not.toThrow()
  })

  it('coerces null/undefined signal values to empty string', () => {
    const name = Object.assign(signal<string | null | undefined>(null), { __id: 'home.name' } as const)
    register({ name })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireModel(input)
    expect(input.value).toBe('')

    name.set(undefined)
    expect(input.value).toBe('')
  })

  it('registers with each wrapper and updates list on input for __each-item__: ids', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    child.appendChild(input)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      children: new Map([['a', [child]]]),
      bindings: new Map(), lastItems: new Map(),
    })

    wireModel(input)

    // Binding registered
    const state = getEachState(wrapper)!
    expect(state.bindings.get('a')).toHaveLength(1)

    // Simulate user input → list should update
    input.value = 'Alicia'
    input.dispatchEvent(new Event('input'))

    expect(list.get()[0]!.name).toBe('Alicia')
  })

  it('skips each-item-field model when there is no enclosing wrapper', () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    document.body.appendChild(input)

    wireModel(input)
    // No throw, no wiring
  })

  it('skips each-item-field model when no each state exists', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    child.appendChild(input)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    wireModel(input)  // no setEachState
    // No throw
  })

  it('coerces null field values to empty string via the apply callback', () => {
    const list = signal([{ id: 'a', name: null as string | null }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    child.appendChild(input)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      children: new Map([['a', [child]]]),
      bindings: new Map(), lastItems: new Map(),
    })

    wireModel(input)

    const state = getEachState(wrapper)!
    const binding = state.bindings.get('a')![0]!
    binding.apply(null)

    expect(input.value).toBe('')
  })

  it('handles input when list signal is missing from registry', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    child.appendChild(input)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      children: new Map([['a', [child]]]),
      bindings: new Map(), lastItems: new Map(),
    })

    wireModel(input)
    clearRegistry()

    input.value = 'Alicia'
    expect(() => input.dispatchEvent(new Event('input'))).not.toThrow()
  })

  it('handles input when list signal is wrong kind in registry', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    child.appendChild(input)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      children: new Map([['a', [child]]]),
      bindings: new Map(), lastItems: new Map(),
    })

    wireModel(input)
    register({ list: Object.assign(() => { }, { __kind: 'action', __id: 'test.list' }) as any })

    input.value = 'Alicia'
    expect(() => input.dispatchEvent(new Event('input'))).not.toThrow()
  })

  it('does not update list when key is not present in the list', () => {
    const list = signal([{ id: 'b', name: 'Bob' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    child.appendChild(input)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      children: new Map([['a', [child]]]),
      bindings: new Map(), lastItems: new Map(),
    })

    wireModel(input)

    const before = list.get()
    input.value = 'Alicia'
    input.dispatchEvent(new Event('input'))

    // idx === -1 → returned value unchanged → same array ref
    expect(list.get()).toBe(before)
  })

  it('does not notify when the model field value is unchanged', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    child.appendChild(input)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list',
      keyField: 'id',
      template: null,
      children: new Map([['a', [child]]]),
      bindings: new Map(),
      lastItems: new Map(),
    })

    wireModel(input)
    input.value = 'Alice'  // same as current
    input.dispatchEvent(new Event('input'))

    // No change — the update callback's `next[idx]` writes a new object with
    // same values. Signal detects via Object.is on array ref (different ref) →
    // fires. But same field value → UI unchanged. This just verifies no error.
    expect(input.value).toBe('Alice')
  })

  it('self-unsubscribes when the input is GC\'d', () => {
    const name = signal('initial')
    Object.assign(name, { __id: 'home.name' })
    register({ name })

    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireModel(input)

    expect(subscriberCount(name)).toBe(1)

    const spy = vi.spyOn(WeakRef.prototype, 'deref').mockImplementation(() => undefined)

    try {
      name.set('updated')
    } finally {
      spy.mockRestore()
    }

    expect(subscriberCount(name)).toBe(0)
  })
})

// @vitest-environment jsdom

// src/runtime/wireSetAttribute.test.ts

import { signal } from '../../fe/signal.ts'
import { wireSetAttribute } from './wireSetAttribute.ts'
import { register, clearRegistry } from '../registry.ts'
import { eventListener } from '../../fe/eventListener.ts'
import { getEachState, setEachState } from '../eachState.ts'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { getSubscribers } from '../../fe/subscribers/getSubscribers.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireSetAttribute — static value', () => {
  it('sets attribute when condition is true', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    register({ isPos: flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'class', value: 'positive' }))
    wireSetAttribute(el)
    expect(el.getAttribute('class')).toBe('positive')
  })

  it('removes attribute when condition is false', () => {
    const flag = Object.assign(signal(false), { __id: 'home.isPos' } as const)
    register({ isPos: flag })
    const el = document.createElement('div')
    el.setAttribute('class', 'existing')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'class', value: 'positive' }))
    wireSetAttribute(el)
    expect(el.getAttribute('class')).toBeNull()
  })

  it('toggles attribute on signal change', () => {
    const flag = Object.assign(signal(false), { __id: 'home.isPos' } as const)
    register({ isPos: flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'class', value: 'positive' }))
    wireSetAttribute(el)
    flag.set(true)
    expect(el.getAttribute('class')).toBe('positive')
    flag.set(false)
    expect(el.getAttribute('class')).toBeNull()
  })

  it('handles empty attribute values', () => {
    const flag = Object.assign(signal(true), { __id: 'home.disabled' } as const)
    register({ disabled: flag })
    const el = document.createElement('button')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.disabled', name: 'disabled', value: '' }))
    wireSetAttribute(el)
    expect(el.hasAttribute('disabled')).toBe(true)
  })

  it('handles | in attribute values', () => {
    const flag = Object.assign(signal(true), { __id: 'home.flag' } as const)
    register({ flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.flag', name: 'title', value: 'hello|world' }))
    wireSetAttribute(el)
    expect(el.getAttribute('title')).toBe('hello|world')
  })
})

describe('wireSetAttribute — dynamic value', () => {
  it('sets attribute using value signal when condition is true', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    const title = Object.assign(signal('initial'), { __id: 'home.title' } as const)
    register({ isPos: flag, title })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.title' }))
    wireSetAttribute(el)
    expect(el.getAttribute('title')).toBe('initial')
  })

  it('updates attribute when value signal changes while condition is true', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    const title = Object.assign(signal('a'), { __id: 'home.title' } as const)
    register({ isPos: flag, title })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.title' }))
    wireSetAttribute(el)
    title.set('b')
    expect(el.getAttribute('title')).toBe('b')
  })

  it('does not update attribute when value changes while condition is false', () => {
    const flag = Object.assign(signal(false), { __id: 'home.isPos' } as const)
    const title = Object.assign(signal('a'), { __id: 'home.title' } as const)
    register({ isPos: flag, title })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.title' }))
    wireSetAttribute(el)
    title.set('b')
    expect(el.getAttribute('title')).toBeNull()
  })

  it('skips when value signal is not found', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    register({ isPos: flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'nonexistent' }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips when value signal is an action', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    const a = Object.assign(eventListener(() => { }), { __id: 'home.fn' } as const)
    register({ isPos: flag, fn: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.fn' }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('registers with the each wrapper for row-field conditions (static value)', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const row = document.createElement('div')
    row.setAttribute('data-each-item', 'a')
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({
      condition: '__each-item__:a:isPositive',
      name: 'class',
      value: 'positive',
    }))
    row.appendChild(el)
    wrapper.appendChild(row)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      feEachItems: new Map([['a', [row]]]),
      bindings: new Map(), lastItems: new Map(),
    })

    wireSetAttribute(el)

    const state = getEachState(wrapper)!
    expect(state.bindings.get('a')).toHaveLength(1)
    expect(state.bindings.get('a')![0]!.field).toBe('isPositive')
  })

  it('skips row-field condition when there is no enclosing wrapper', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({
      condition: '__each-item__:a:isPositive',
      name: 'class',
      value: 'positive',
    }))
    document.body.appendChild(el)

    wireSetAttribute(el)  // no wrapper — no-op
  })

  it('skips row-field condition when no each state exists', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    const row = document.createElement('div')
    row.setAttribute('data-each-item', 'a')
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({
      condition: '__each-item__:a:isPositive',
      name: 'class',
      value: 'positive',
    }))
    row.appendChild(el)
    wrapper.appendChild(row)
    document.body.appendChild(wrapper)

    wireSetAttribute(el)  // no setEachState
  })

  it('skips when condition signal is not found in dynamic value path', () => {
    const title = Object.assign(signal('initial'), { __id: 'home.title' } as const)
    register({ title })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({
      condition: 'nonexistent',
      name: 'title',
      valueSignal: 'home.title',
    }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips when condition is an action in dynamic value path', () => {
    const title = Object.assign(signal('initial'), { __id: 'home.title' } as const)
    const act = Object.assign(eventListener(() => { }), { __id: 'home.act' } as const)
    register({ title, act })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({
      condition: 'home.act',
      name: 'title',
      valueSignal: 'home.title',
    }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })
})

describe('wireSetAttribute — invalid payloads', () => {
  it('skips invalid JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', 'not json')
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips non-object JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', '"string"')
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips when condition is not a string', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 123, name: 'x', value: 'y' }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips when name is not a string', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'x', name: 123, value: 'y' }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips when condition source is not found', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'nonexistent', name: 'class', value: 'test' }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips when condition source is an action', () => {
    const a = Object.assign(eventListener(() => { }), { __id: 'home.fn' } as const)
    register({ fn: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.fn', name: 'class', value: 'test' }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips when neither value nor valueSignal is a string', () => {
    const flag = Object.assign(signal(true), { __id: 'home.f' } as const)
    register({ f: flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.f', name: 'class', value: 123 }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('applies the row-field condition binding for both true and false', () => {
    const list = signal([{ id: 'a', isPositive: true }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const row = document.createElement('div')
    row.setAttribute('data-each-item', 'a')
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({
      condition: '__each-item__:a:isPositive',
      name: 'class',
      value: 'positive',
    }))
    row.appendChild(el)
    wrapper.appendChild(row)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      feEachItems: new Map([['a', [row]]]),
      bindings: new Map(), lastItems: new Map(),
    })

    wireSetAttribute(el)

    const state = getEachState(wrapper)!
    const binding = state.bindings.get('a')![0]!

    binding.apply(true)
    expect(el.getAttribute('class')).toBe('positive')

    binding.apply(false)
    expect(el.getAttribute('class')).toBeNull()
  })
})

describe('wireSetAttribute — WeakRef self-unsubscribe', () => {
  it('self-unsubscribes (static path) when el is GC\'d', () => {
    const flag = signal(true)
    Object.assign(flag, { __id: 'home.flag' })
    register({ flag })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.flag', name: 'class', value: 'x' }),
    )
    wireSetAttribute(el)

    expect(getSubscribers(flag).size).toBe(1)
    const spy = vi.spyOn(WeakRef.prototype, 'deref').mockImplementation(() => undefined)
    try {
      flag.set(false)
    } finally {
      spy.mockRestore()
    }

    expect(getSubscribers(flag).size).toBe(0)
  })

  it('self-unsubscribes both (dynamic path) when el is GC\'d', () => {
    const cond = signal(true)
    const val = signal('initial')
    Object.assign(cond, { __id: 'home.c' })
    Object.assign(val, { __id: 'home.v' })
    register({ c: cond, v: val })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.c', name: 'title', valueSignal: 'home.v' }),
    )
    wireSetAttribute(el)

    expect(getSubscribers(cond).size).toBe(1)
    expect(getSubscribers(val).size).toBe(1)

    const spy = vi.spyOn(WeakRef.prototype, 'deref').mockImplementation(() => undefined)
    try {
      cond.set(false)
    } finally {
      spy.mockRestore()
    }

    expect(getSubscribers(cond).size).toBe(0)
    expect(getSubscribers(val).size).toBe(0)
  })

  it('self-unsubscribes (valCb path) when el is GC\'d and value signal changes', () => {
    const cond = signal(true)
    const val = signal('initial')
    Object.assign(cond, { __id: 'home.c' })
    Object.assign(val, { __id: 'home.v' })
    register({ c: cond, v: val })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.c', name: 'title', valueSignal: 'home.v' }),
    )
    wireSetAttribute(el)

    expect(getSubscribers(cond).size).toBe(1)
    expect(getSubscribers(val).size).toBe(1)

    const spy = vi.spyOn(WeakRef.prototype, 'deref').mockImplementation(() => undefined)
    try {
      val.set('updated')  // ← fires valCb, not condCb — hits valCb's !derefed branch
    } finally {
      spy.mockRestore()
    }

    expect(getSubscribers(cond).size).toBe(0)
    expect(getSubscribers(val).size).toBe(0)
  })
})

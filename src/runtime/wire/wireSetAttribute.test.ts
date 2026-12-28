// @vitest-environment jsdom

// src/runtime/wireSetAttribute.test.ts

import { obj } from '../../fe/obj/obj.ts'
import { arr } from '../../fe/arr/arr.ts'
import { signal } from '../../fe/signal.ts'
import { computed } from '../../fe/computed.ts'
import { wireSetAttribute } from './wireSetAttribute.ts'
import { register, clearRegistry } from '../registry.ts'
import { eventListener } from '../../fe/eventListener.ts'
import { getEachState, setEachState } from '../eachState.ts'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { getSubscribers } from '../../fe/subscribers/getSubscribers.ts'
import { subscriberCount } from '../../fe/subscribers/getSubscribers.ts'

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

  it('registers with the each wrapper for each-item-field conditions (static value)', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({
      condition: '__each-item__:a:isPositive',
      name: 'class',
      value: 'positive',
    }))
    child.appendChild(el)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      records: new Map([['a', { item: { id: 'a', isPositive: true }, index: 0, elements: [child], bindings: [] }]]),
    })

    wireSetAttribute(el)

    const state = getEachState(wrapper)!
    expect(state.records.get('a')!.bindings).toHaveLength(1)
    expect(state.records.get('a')!.bindings[0]!.field).toBe('isPositive')
  })

  it('skips each-item-field condition when there is no enclosing wrapper', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({
      condition: '__each-item__:a:isPositive',
      name: 'class',
      value: 'positive',
    }))
    document.body.appendChild(el)

    wireSetAttribute(el)  // no wrapper — no-op
  })

  it('skips each-item-field condition when no each state exists', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({
      condition: '__each-item__:a:isPositive',
      name: 'class',
      value: 'positive',
    }))
    child.appendChild(el)
    wrapper.appendChild(child)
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

  it('applies the each-item-field condition binding for both true and false', () => {
    const list = signal([{ id: 'a', isPositive: true }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({
      condition: '__each-item__:a:isPositive',
      name: 'class',
      value: 'positive',
    }))
    child.appendChild(el)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      records: new Map([['a', { item: { id: 'a', isPositive: true }, index: 0, elements: [child], bindings: [] }]]),
    })

    wireSetAttribute(el)

    const state = getEachState(wrapper)!
    const binding = state.records.get('a')!.bindings[0]!

    // ← these two calls were missing — they exercise lines 40-41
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

    expect(subscriberCount(flag)).toBe(1)
    const spy = vi.spyOn(WeakRef.prototype, 'deref').mockImplementation(() => undefined)
    try {
      flag.set(false)
    } finally {
      spy.mockRestore()
    }

    expect(subscriberCount(flag)).toBe(0)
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

    expect(subscriberCount(cond)).toBe(1)
    expect(subscriberCount(val)).toBe(1)

    const spy = vi.spyOn(WeakRef.prototype, 'deref').mockImplementation(() => undefined)
    try {
      cond.set(false)
    } finally {
      spy.mockRestore()
    }

    expect(subscriberCount(cond)).toBe(0)
    expect(subscriberCount(val)).toBe(0)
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

    expect(subscriberCount(cond)).toBe(1)
    expect(subscriberCount(val)).toBe(1)

    const spy = vi.spyOn(WeakRef.prototype, 'deref').mockImplementation(() => undefined)
    try {
      val.set('updated')  // ← fires valCb, not condCb — hits valCb's !derefed branch
    } finally {
      spy.mockRestore()
    }

    expect(subscriberCount(cond)).toBe(0)
    expect(subscriberCount(val)).toBe(0)
  })
})

describe('wireSetAttribute — static-value condition kinds', () => {
  it('accepts a computed condition', () => {
    const src = signal(true)
    const cond = Object.assign(computed(() => src.get()), { __id: 'home.isPos' } as const)
    register({ isPos: cond })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.isPos', name: 'class', value: 'positive' }),
    )
    wireSetAttribute(el)

    expect(el.getAttribute('class')).toBe('positive')
    src.set(false)
    expect(el.getAttribute('class')).toBeNull()
  })

  it('accepts a propSignal condition', () => {
    const o = obj({ active: true })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.form.active', name: 'class', value: 'positive' }),
    )
    wireSetAttribute(el)

    expect(el.getAttribute('class')).toBe('positive')
    o.setProp('active', false)
    expect(el.getAttribute('class')).toBeNull()
  })

  it('rejects an array signal condition (wrong kind)', () => {
    const a = arr<number>([1])
    Object.assign(a, { __id: 'home.items' })
    register({ items: a })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.items', name: 'class', value: 'positive' }),
    )
    wireSetAttribute(el)

    expect(el.getAttribute('class')).toBeNull()
  })

  it('rejects an object signal condition (wrong kind)', () => {
    const o = obj({ x: 1 })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.form', name: 'class', value: 'positive' }),
    )
    wireSetAttribute(el)

    expect(el.getAttribute('class')).toBeNull()
  })
})

describe('wireSetAttribute — dynamic value-signal kinds', () => {
  it('accepts a computed value signal', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    const src = signal('initial')
    const val = Object.assign(computed(() => src.get()), { __id: 'home.title' } as const)
    register({ isPos: flag, title: val })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.title' }),
    )
    wireSetAttribute(el)

    expect(el.getAttribute('title')).toBe('initial')
    src.set('updated')
    expect(el.getAttribute('title')).toBe('updated')
  })

  it('accepts a propSignal value signal', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    const o = obj({ title: 'initial' })
    Object.assign(o, { __id: 'home.form' })
    register({ isPos: flag, form: o })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.form.title' }),
    )
    wireSetAttribute(el)

    expect(el.getAttribute('title')).toBe('initial')
    o.setProp('title', 'updated')
    expect(el.getAttribute('title')).toBe('updated')
  })

  it('rejects an array signal value signal', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    const a = arr<number>([1])
    Object.assign(a, { __id: 'home.items' })
    register({ isPos: flag, items: a })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.items' }),
    )
    wireSetAttribute(el)

    expect(el.getAttribute('title')).toBeNull()
  })
})

describe('wireSetAttribute — dynamic condition kinds', () => {
  it('accepts a computed condition', () => {
    const src = signal(true)
    const cond = Object.assign(computed(() => src.get()), { __id: 'home.isPos' } as const)
    const val = Object.assign(signal('initial'), { __id: 'home.title' } as const)
    register({ isPos: cond, title: val })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.title' }),
    )
    wireSetAttribute(el)

    expect(el.getAttribute('title')).toBe('initial')
    src.set(false)
    expect(el.getAttribute('title')).toBeNull()
  })

  it('accepts a propSignal condition', () => {
    const o = obj({ active: true })
    Object.assign(o, { __id: 'home.form' })
    const val = Object.assign(signal('initial'), { __id: 'home.title' } as const)
    register({ form: o, title: val })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.form.active', name: 'title', valueSignal: 'home.title' }),
    )
    wireSetAttribute(el)

    expect(el.getAttribute('title')).toBe('initial')
    o.setProp('active', false)
    expect(el.getAttribute('title')).toBeNull()
  })

  it('rejects an array signal condition', () => {
    const a = arr<number>([1])
    Object.assign(a, { __id: 'home.items' })
    const val = Object.assign(signal('initial'), { __id: 'home.title' } as const)
    register({ items: a, title: val })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.items', name: 'title', valueSignal: 'home.title' }),
    )
    wireSetAttribute(el)

    expect(el.getAttribute('title')).toBeNull()
  })
})

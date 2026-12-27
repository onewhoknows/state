// @vitest-environment jsdom

// src/runtime/wireText.test.ts

import { wireText } from './wireText.ts'
import { obj } from '../../fe/obj/obj.ts'
import { arr } from '../../fe/arr/arr.ts'
import { signal } from '../../fe/signal.ts'
import { getEachState } from '../eachState.ts'
import { computed } from '../../fe/computed.ts'
import { register, clearRegistry } from '../registry.ts'
import { eventListener } from '../../fe/eventListener.ts'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { subscriberCount } from '../../fe/subscribers/getSubscribers.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireText', () => {
  it('wires textContent to a signal', () => {
    const s = Object.assign(signal('initial'), { __id: 'home.greeting' } as const)
    register({ greeting: s })
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.greeting')
    wireText(el)
    expect(el.textContent).toBe('initial')
    s.set('updated')
    expect(el.textContent).toBe('updated')
  })

  it('wires textContent to a computed', () => {
    const num = signal(1)
    const doubled = Object.assign(computed(() => num.get() * 2), { __id: 'home.doubled' } as const)
    register({ doubled })
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.doubled')
    wireText(el)
    expect(el.textContent).toBe('2')
    num.set(5)
    expect(el.textContent).toBe('10')
  })

  it('stringifies non-string values', () => {
    const num = Object.assign(signal(42), { __id: 'home.num' } as const)
    register({ num })
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.num')
    wireText(el)
    expect(el.textContent).toBe('42')
  })

  it('skips when source not found', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'nonexistent')
    expect(() => wireText(el)).not.toThrow()
  })

  it('skips when source is an action (wrong kind)', () => {
    const a = Object.assign(eventListener(() => { }), { __id: 'home.fn' } as const)
    register({ fn: a })
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.fn')
    wireText(el)
    expect(el.textContent).toBe('')
  })

  it('registers with the enclosing each wrapper for __each-item__: prefixed ids', async () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const text = document.createElement('span')
    text.setAttribute('data-state-text', '__each-item__:a:name')
    child.appendChild(text)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    const { setEachState } = await import('../eachState.ts')  // dynamic if module-level import isn't in place
    // ... or add setEachState to imports
    // set up fake state
    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      children: new Map([['a', [child]]]),
      bindings: new Map(), lastItems: new Map(),
    })

    wireText(text)

    const state = getEachState(wrapper)!
    expect(state.bindings.get('a')).toHaveLength(1)
    expect(state.bindings.get('a')![0]!.field).toBe('name')
  })

  it('skips each-item-field registration when there is no enclosing wrapper', () => {
    const text = document.createElement('span')
    text.setAttribute('data-state-text', '__each-item__:a:name')
    document.body.appendChild(text)

    wireText(text)  // no closest([data-state-each]) — no-op
    expect(text.textContent).toBe('')
  })

  it('skips each-item-field registration when the each state has not been set up', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const text = document.createElement('span')
    text.setAttribute('data-state-text', '__each-item__:a:name')
    child.appendChild(text)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    // No setEachState call — getEachState returns undefined
    wireText(text)
    expect(text.textContent).toBe('')
  })
})

describe('wireText — WeakRef self-unsubscribe', () => {
  it('self-unsubscribes when the element is GC\'d', () => {
    const s = signal('initial')
    Object.assign(s, { __id: 'home.x' })
    register({ x: s })

    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.x')
    document.body.appendChild(el)

    wireText(el)
    expect(subscriberCount(s)).toBe(1)

    const spy = vi.spyOn(WeakRef.prototype, 'deref').mockImplementation(() => undefined)
    try {
      s.set('updated')
    } finally {
      spy.mockRestore()
    }

    expect(subscriberCount(s)).toBe(0)
  })
})

describe('wireText — source kinds', () => {
  it('wires textContent to a propSignal', () => {
    const o = obj({ greeting: 'hello' })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })

    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.form.greeting')
    wireText(el)

    expect(el.textContent).toBe('hello')
    o.setProp('greeting', 'bye')
    expect(el.textContent).toBe('bye')
  })

  it('rejects an array signal source (wrong kind)', () => {
    const a = arr<string>(['item'])
    Object.assign(a, { __id: 'home.items' })
    register({ items: a })

    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.items')
    wireText(el)

    expect(el.textContent).toBe('')
  })

  it('rejects an object signal source (wrong kind)', () => {
    const o = obj({ x: 1 })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })

    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.form')
    wireText(el)

    expect(el.textContent).toBe('')
  })
})

// @vitest-environment jsdom
// src/runtime/wire/wireOnEvent/wireOnEvent.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { wireOnEvent } from './wireOnEvent.ts'
import { register, clearRegistry } from '../../registry.ts'
import { setEachState } from '../../eachState.ts'
import { signal } from '../../../fe/signal.ts'
import { eventListener } from '../../../fe/eventListener.ts'
import type { EachItemAccessor, EventContext } from '../../../types.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

function setupChild(button: HTMLButtonElement, keyValue: string): Element {
  const wrapper = document.createElement('div')
  wrapper.setAttribute('data-state-each', 'test.list')
  wrapper.setAttribute('data-state-key', 'id')

  const feEachItem = document.createElement('div')
  feEachItem.setAttribute('data-each-item', keyValue)
  feEachItem.appendChild(button)
  wrapper.appendChild(feEachItem)
  document.body.appendChild(wrapper)

  setEachState(wrapper, {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records: new Map([
      [keyValue, { item: undefined, index: -1, elements: [feEachItem], bindings: [] }],
    ]),
  })

  return wrapper
}

describe('wireOnEvent — basic dispatch', () => {
  it('fires the action with an EventContext', () => {
    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'home.click' } as const)
    register({ click: act })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', beArgs: {} }))
    wireOnEvent(el)

    el.dispatchEvent(new Event('click'))

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as EventContext
    expect(ctx.event).toBeInstanceOf(Event)
    expect(ctx.el).toBe(el)
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
    expect(ctx.beArgs).toEqual({})
    expect(ctx.feEachItem).toBeUndefined()
  })

  it('handles any event name', () => {
    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'home.key' } as const)
    register({ key: act })

    const el = document.createElement('input')
    el.setAttribute('data-state-on-keydown', JSON.stringify({ id: 'home.key', beArgs: {} }))
    wireOnEvent(el)

    el.dispatchEvent(new Event('keydown'))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('handles multiple events on the same element', () => {
    const clickHandler = vi.fn()
    const focusHandler = vi.fn()
    const clickAct = Object.assign(eventListener(clickHandler), { __id: 'home.click' } as const)
    const focusAct = Object.assign(eventListener(focusHandler), { __id: 'home.focus' } as const)
    register({ click: clickAct, focus: focusAct })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', beArgs: {} }))
    el.setAttribute('data-state-on-focus', JSON.stringify({ id: 'home.focus', beArgs: {} }))
    wireOnEvent(el)

    el.dispatchEvent(new Event('click'))
    el.dispatchEvent(new Event('focus'))

    expect(clickHandler).toHaveBeenCalledTimes(1)
    expect(focusHandler).toHaveBeenCalledTimes(1)
  })

  it('passes extra beArgs in ctx.beArgs', () => {
    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'home.log' } as const)
    register({ log: act })

    const el = document.createElement('button')
    el.setAttribute(
      'data-state-on-click',
      JSON.stringify({ id: 'home.log', beArgs: { greeting: 'hello', count: 42 } }),
    )
    wireOnEvent(el)

    el.dispatchEvent(new Event('click'))

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as EventContext
    expect(ctx.beArgs).toEqual({ greeting: 'hello', count: 42 })
  })

  it('defaults beArgs to {} when missing', () => {
    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'home.click' } as const)
    register({ click: act })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click' }))
    wireOnEvent(el)

    el.dispatchEvent(new Event('click'))

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as EventContext
    expect(ctx.beArgs).toEqual({})
  })
})

describe('wireOnEvent — listener options', () => {
  it('applies listener options when provided', () => {
    const addSpy = vi.spyOn(HTMLButtonElement.prototype, 'addEventListener')
    const act = Object.assign(eventListener(() => { }), { __id: 'home.click' } as const)
    register({ click: act })

    const el = document.createElement('button')
    el.setAttribute(
      'data-state-on-click',
      JSON.stringify({ id: 'home.click', beArgs: {}, options: { passive: true } }),
    )
    wireOnEvent(el)

    expect(addSpy).toHaveBeenCalledWith('click', expect.any(Function), { passive: true })
    addSpy.mockRestore()
  })

  it('omits options when empty object', () => {
    const addSpy = vi.spyOn(HTMLButtonElement.prototype, 'addEventListener')
    const act = Object.assign(eventListener(() => { }), { __id: 'home.click' } as const)
    register({ click: act })

    const el = document.createElement('button')
    el.setAttribute(
      'data-state-on-click',
      JSON.stringify({ id: 'home.click', beArgs: {}, options: {} }),
    )
    wireOnEvent(el)

    expect(addSpy).toHaveBeenCalledWith('click', expect.any(Function))
    addSpy.mockRestore()
  })
})

describe('wireOnEvent — attribute scanning', () => {
  it('skips data-state-on-mount', () => {
    const addSpy = vi.spyOn(HTMLButtonElement.prototype, 'addEventListener')
    const act = Object.assign(eventListener(() => { }), { __id: 'home.mount' } as const)
    register({ mount: act })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.mount', beArgs: {} }))
    wireOnEvent(el)

    expect(addSpy).not.toHaveBeenCalled()
    addSpy.mockRestore()
  })

  it('skips data-state-on- with empty event name', () => {
    const act = Object.assign(eventListener(() => { }), { __id: 'home.f' } as const)
    register({ f: act })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-', JSON.stringify({ id: 'home.f', beArgs: {} }))
    expect(() => wireOnEvent(el)).not.toThrow()
  })

  it('skips empty attribute value', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', '')
    expect(() => wireOnEvent(el)).not.toThrow()
  })

  it('skips invalid JSON', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', 'not json')
    expect(() => wireOnEvent(el)).not.toThrow()
  })

  it('skips non-object JSON', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', '"string"')
    expect(() => wireOnEvent(el)).not.toThrow()
  })

  it('skips when id is not a string', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 123, beArgs: {} }))
    expect(() => wireOnEvent(el)).not.toThrow()
  })

  it('ignores attributes that do not start with the prefix', () => {
    const addSpy = vi.spyOn(HTMLButtonElement.prototype, 'addEventListener')
    const el = document.createElement('button')
    el.setAttribute('class', 'btn')
    el.setAttribute('data-other', 'value')
    wireOnEvent(el)

    expect(addSpy).not.toHaveBeenCalled()
    addSpy.mockRestore()
  })
})

describe('wireOnEvent — runtime guards', () => {
  it('skips when action is not found (still safe to click)', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'nonexistent', beArgs: {} }))
    wireOnEvent(el)

    expect(() => el.dispatchEvent(new Event('click'))).not.toThrow()
  })

  it('skips when source is a signal (wrong kind)', () => {
    const s = Object.assign(signal(0), { __id: 'home.num' } as const)
    register({ num: s })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.num', beArgs: {} }))
    wireOnEvent(el)

    expect(() => el.dispatchEvent(new Event('click'))).not.toThrow()
  })

  it('fires the CURRENT action, not the one captured at wire time (HMR support)', () => {
    const first = vi.fn()
    const second = vi.fn()
    const action1 = Object.assign(eventListener(first), { __id: 'home.click' } as const)
    const action2 = Object.assign(eventListener(second), { __id: 'home.click' } as const)
    register({ click: action1 })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', beArgs: {} }))
    wireOnEvent(el)

    register({ click: action2 })
    el.dispatchEvent(new Event('click'))

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })
})

describe('wireOnEvent — feEachItem support', () => {
  it('passes an EachItemAccessor via ctx.feEachItem', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'test.delete' } as const)
    register({ delete: act })

    const button = document.createElement('button')
    button.setAttribute(
      'data-state-on-click',
      JSON.stringify({ id: 'test.delete', beArgs: {}, feEachItem: true }),
    )
    setupChild(button, 'a')

    wireOnEvent(button)
    button.click()

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as EventContext
    const feEachItem = ctx.feEachItem as EachItemAccessor<{ id: string; name: string }>
    expect(typeof feEachItem).toBe('function')
    expect(feEachItem()).toEqual({ id: 'a', name: 'Alice' })
    expect(feEachItem.__eachItemKey).toBe('a')
    expect(feEachItem.__index).toBe(0)
  })

  it('exposes __index matching the row position', () => {
    const list = signal([
      { id: 'a', name: 'Alice' },
      { id: 'b', name: 'Bob' },
      { id: 'c', name: 'Carol' },
    ])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'test.delete' } as const)
    register({ delete: act })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')

    const bChild = document.createElement('div')
    bChild.setAttribute('data-each-item', 'b')
    const bButton = document.createElement('button')
    bButton.setAttribute(
      'data-state-on-click',
      JSON.stringify({ id: 'test.delete', beArgs: {}, feEachItem: true }),
    )
    bChild.appendChild(bButton)
    wrapper.appendChild(bChild)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list',
      keyField: 'id',
      template: null,
      records: new Map([
        ['b', { item: undefined, index: -1, elements: [bChild], bindings: [] }],
      ]),
    })

    wireOnEvent(bButton)
    bButton.click()

    const ctx = handler.mock.calls[0]![0] as EventContext
    const feEachItem = ctx.feEachItem as EachItemAccessor<{ id: string; name: string }>
    expect(feEachItem.__index).toBe(1)
  })

  it('exposes field access via row(field).get()', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'test.delete' } as const)
    register({ delete: act })

    const button = document.createElement('button')
    button.setAttribute(
      'data-state-on-click',
      JSON.stringify({ id: 'test.delete', beArgs: {}, feEachItem: true }),
    )
    setupChild(button, 'a')

    wireOnEvent(button)
    button.click()

    const ctx = handler.mock.calls[0]![0] as EventContext
    const feEachItem = ctx.feEachItem as EachItemAccessor<{ id: string; name: string }>
    expect(feEachItem('name').get()).toBe('Alice')
    expect(feEachItem('id').get()).toBe('a')
  })

  it('passes beArgs in ctx.beArgs alongside ctx.feEachItem', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'test.delete' } as const)
    register({ delete: act })

    const button = document.createElement('button')
    button.setAttribute(
      'data-state-on-click',
      JSON.stringify({ id: 'test.delete', beArgs: { extra: 'x' }, feEachItem: true }),
    )
    setupChild(button, 'a')

    wireOnEvent(button)
    button.click()

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as EventContext
    const feEachItem = ctx.feEachItem as EachItemAccessor<{ id: string; name: string }>
    expect(feEachItem()).toEqual({ id: 'a', name: 'Alice' })
    expect(ctx.beArgs).toEqual({ extra: 'x' })
  })

  it('resolves the item fresh at click time', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'test.delete' } as const)
    register({ delete: act })

    const button = document.createElement('button')
    button.setAttribute(
      'data-state-on-click',
      JSON.stringify({ id: 'test.delete', beArgs: {}, feEachItem: true }),
    )
    setupChild(button, 'a')

    wireOnEvent(button)
    list.set([{ id: 'a', name: 'Alicia' }])
    button.click()

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as EventContext
    const feEachItem = ctx.feEachItem as EachItemAccessor<{ id: string; name: string }>
    expect(feEachItem()).toEqual({ id: 'a', name: 'Alicia' })
  })

  it('skips firing when item resolution fails (item removed)', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'test.delete' } as const)
    register({ delete: act })

    const button = document.createElement('button')
    button.setAttribute(
      'data-state-on-click',
      JSON.stringify({ id: 'test.delete', beArgs: {}, feEachItem: true }),
    )
    setupChild(button, 'a')

    wireOnEvent(button)
    list.set([])
    button.click()

    expect(handler).not.toHaveBeenCalled()
  })

  it('skips firing when there is no enclosing feEachItem', () => {
    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'test.delete' } as const)
    register({ delete: act })

    const button = document.createElement('button')
    button.setAttribute(
      'data-state-on-click',
      JSON.stringify({ id: 'test.delete', beArgs: {}, feEachItem: true }),
    )
    document.body.appendChild(button)

    wireOnEvent(button)
    button.click()

    expect(handler).not.toHaveBeenCalled()
  })

  it('preserves numeric key type in __eachItemKey', () => {
    const list = signal([{ id: 42, name: 'Forty-Two' }] as { id: number; name: string }[])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'test.delete' } as const)
    register({ delete: act })

    const button = document.createElement('button')
    button.setAttribute(
      'data-state-on-click',
      JSON.stringify({ id: 'test.delete', beArgs: {}, feEachItem: true }),
    )
    setupChild(button, '42')

    wireOnEvent(button)
    button.click()

    const ctx = handler.mock.calls[0]![0] as EventContext
    const feEachItem = ctx.feEachItem as EachItemAccessor<{ id: number; name: string }>
    // Numeric key preserved as number (not string "42")
    expect(feEachItem.__eachItemKey).toBe(42)
  })
})

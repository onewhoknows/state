// @vitest-environment jsdom
// src/runtime/wire/wireOnEvent/wireOnEvent.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { wireOnEvent } from './wireOnEvent.ts'
import { register, clearRegistry } from '../../registry.ts'
import { setEachState } from '../../eachState.ts'
import { signal } from '../../../fe/signal.ts'
import { eventListener } from '../../../fe/eventListener.ts'
import type { EventContext } from '../../../fe/types.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

// ─── helpers ────────────────────────────────────────────────────────

function setupRow(button: HTMLButtonElement, keyValue: string): Element {
  const wrapper = document.createElement('div')
  wrapper.setAttribute('data-state-each', 'test.list')
  wrapper.setAttribute('data-state-key', 'id')

  const row = document.createElement('div')
  row.setAttribute('data-each-row', keyValue)
  row.appendChild(button)
  wrapper.appendChild(row)
  document.body.appendChild(wrapper)

  setEachState(wrapper, {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    rows: new Map([[keyValue, [row]]]),
    bindings: new Map(),
    lastItems: new Map(),
  })

  return wrapper
}

// ─── basic dispatch ─────────────────────────────────────────────────

describe('wireOnEvent — basic dispatch', () => {
  it('adds a click listener that fires the action with the event context', () => {
    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'home.click' } as const)
    register({ click: act })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [] }))
    wireOnEvent(el)

    el.dispatchEvent(new Event('click'))

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as EventContext
    expect(ctx.event).toBeInstanceOf(Event)
    expect(ctx.el).toBe(el)
  })

  it('handles any event name', () => {
    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'home.key' } as const)
    register({ key: act })

    const el = document.createElement('input')
    el.setAttribute('data-state-on-keydown', JSON.stringify({ id: 'home.key', args: [] }))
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
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [] }))
    el.setAttribute('data-state-on-focus', JSON.stringify({ id: 'home.focus', args: [] }))
    wireOnEvent(el)

    el.dispatchEvent(new Event('click'))
    el.dispatchEvent(new Event('focus'))

    expect(clickHandler).toHaveBeenCalledTimes(1)
    expect(focusHandler).toHaveBeenCalledTimes(1)
  })

  it('passes extra args inside ctx.args', () => {
    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'home.log' } as const)
    register({ log: act })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.log', args: ['hello', 42] }))
    wireOnEvent(el)

    el.dispatchEvent(new Event('click'))

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as EventContext
    expect(ctx.args).toEqual(['hello', 42])
  })

  it('defaults args to [] when missing from payload', () => {
    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'home.click' } as const)
    register({ click: act })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click' }))
    wireOnEvent(el)

    el.dispatchEvent(new Event('click'))

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as EventContext
    expect(ctx.args).toEqual([])
  })
})

// ─── listener options ───────────────────────────────────────────────

describe('wireOnEvent — listener options', () => {
  it('applies listener options when provided', () => {
    const addSpy = vi.spyOn(HTMLButtonElement.prototype, 'addEventListener')
    const act = Object.assign(eventListener(() => { }), { __id: 'home.click' } as const)
    register({ click: act })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [], options: { passive: true } }))
    wireOnEvent(el)

    expect(addSpy).toHaveBeenCalledWith('click', expect.any(Function), { passive: true })
    addSpy.mockRestore()
  })

  it('omits options when empty object', () => {
    const addSpy = vi.spyOn(HTMLButtonElement.prototype, 'addEventListener')
    const act = Object.assign(eventListener(() => { }), { __id: 'home.click' } as const)
    register({ click: act })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [], options: {} }))
    wireOnEvent(el)

    expect(addSpy).toHaveBeenCalledWith('click', expect.any(Function))
    addSpy.mockRestore()
  })
})

// ─── attribute scanning ─────────────────────────────────────────────

describe('wireOnEvent — attribute scanning', () => {
  it('skips data-state-on-mount (belongs to wireOnMount)', () => {
    const addSpy = vi.spyOn(HTMLButtonElement.prototype, 'addEventListener')
    const act = Object.assign(eventListener(() => { }), { __id: 'home.mount' } as const)
    register({ mount: act })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.mount', args: [] }))
    wireOnEvent(el)

    expect(addSpy).not.toHaveBeenCalled()
    addSpy.mockRestore()
  })

  it('skips data-state-on- with empty event name', () => {
    const act = Object.assign(eventListener(() => { }), { __id: 'home.f' } as const)
    register({ f: act })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-', JSON.stringify({ id: 'home.f', args: [] }))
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
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 123, args: [] }))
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

// ─── runtime guards ────────────────────────────────────────────────

describe('wireOnEvent — runtime guards', () => {
  it('skips when the action is not found (still safe to click)', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'nonexistent', args: [] }))
    wireOnEvent(el)

    expect(() => el.dispatchEvent(new Event('click'))).not.toThrow()
  })

  it('skips when the source is a signal (wrong kind)', () => {
    const s = Object.assign(signal(0), { __id: 'home.num' } as const)
    register({ num: s })

    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.num', args: [] }))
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
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [] }))
    wireOnEvent(el)

    register({ click: action2 })
    el.dispatchEvent(new Event('click'))

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })
})

// ─── row support ────────────────────────────────────────────────────

describe('wireOnEvent — row support', () => {
  it('passes the current item from the enclosing each row via ctx.row', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'test.delete' } as const)
    register({ delete: act })

    const button = document.createElement('button')
    button.setAttribute('data-state-on-click', JSON.stringify({ id: 'test.delete', args: [], row: true }))
    setupRow(button, 'a')

    wireOnEvent(button)
    button.click()

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as EventContext
    expect(ctx.row).toEqual({ id: 'a', name: 'Alice' })
  })

  it('passes args alongside the row', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'test.delete' } as const)
    register({ delete: act })

    const button = document.createElement('button')
    button.setAttribute('data-state-on-click', JSON.stringify({ id: 'test.delete', args: ['extra'], row: true }))
    setupRow(button, 'a')

    wireOnEvent(button)
    button.click()

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as EventContext
    expect(ctx.row).toEqual({ id: 'a', name: 'Alice' })
    expect(ctx.args).toEqual(['extra'])
  })

  it('resolves the item fresh at click time (not stale snapshot)', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'test.delete' } as const)
    register({ delete: act })

    const button = document.createElement('button')
    button.setAttribute('data-state-on-click', JSON.stringify({ id: 'test.delete', args: [], row: true }))
    setupRow(button, 'a')

    wireOnEvent(button)
    list.set([{ id: 'a', name: 'Alicia' }])
    button.click()

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as EventContext
    expect(ctx.row).toEqual({ id: 'a', name: 'Alicia' })
  })

  it('skips firing when item resolution fails (item removed from list)', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'test.delete' } as const)
    register({ delete: act })

    const button = document.createElement('button')
    button.setAttribute('data-state-on-click', JSON.stringify({ id: 'test.delete', args: [], row: true }))
    setupRow(button, 'a')

    wireOnEvent(button)
    list.set([])
    button.click()

    expect(handler).not.toHaveBeenCalled()
  })

  it('skips firing when there is no enclosing row', () => {
    const handler = vi.fn()
    const act = Object.assign(eventListener(handler), { __id: 'test.delete' } as const)
    register({ delete: act })

    const button = document.createElement('button')
    button.setAttribute('data-state-on-click', JSON.stringify({ id: 'test.delete', args: [], row: true }))
    document.body.appendChild(button)

    wireOnEvent(button)
    button.click()

    expect(handler).not.toHaveBeenCalled()
  })
})

// @vitest-environment jsdom

// src/runtime/wireOnEvent.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { wireOnEvent } from './wireOnEvent.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'
import { eventListener } from '../../fe/eventListener.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireOnEvent — basic', () => {
  it('adds a click listener', () => {
    const handler = vi.fn()
    const a = Object.assign(eventListener((e: Event) => handler(e)), { __id: 'home.click' } as const)
    register({ click: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [] }))
    wireOnEvent(el)
    el.dispatchEvent(new Event('click'))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('handles any event name', () => {
    const handler = vi.fn()
    const a = Object.assign(eventListener((e: Event) => handler(e)), { __id: 'home.key' } as const)
    register({ key: a })
    const el = document.createElement('input')
    el.setAttribute('data-state-on-keydown', JSON.stringify({ id: 'home.key', args: [] }))
    wireOnEvent(el)
    el.dispatchEvent(new Event('keydown'))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('passes extra args to the action', () => {
    const handler = vi.fn()
    const a = Object.assign(
      eventListener((e: Event, arg: { id: number }) => handler(e, arg)),
      { __id: 'home.deleteTodo' } as const,
    )
    register({ deleteTodo: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.deleteTodo', args: [{ id: 42 }] }))
    wireOnEvent(el)
    const event = new Event('click')
    el.dispatchEvent(event)
    expect(handler).toHaveBeenCalledWith(event, { id: 42 })
  })

  it('defaults args to [] when missing from payload', () => {
    const handler = vi.fn()
    const a = Object.assign(eventListener((e: Event) => handler(e)), { __id: 'home.click' } as const)
    register({ click: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click' }))
    wireOnEvent(el)
    el.dispatchEvent(new Event('click'))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('applies listener options when provided', () => {
    const addSpy = vi.spyOn(HTMLButtonElement.prototype, 'addEventListener')
    const a = Object.assign(eventListener(() => { }), { __id: 'home.click' } as const)
    register({ click: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [], options: { passive: true } }))
    wireOnEvent(el)
    expect(addSpy).toHaveBeenCalledWith('click', expect.any(Function), { passive: true })
    addSpy.mockRestore()
  })

  it('omits options when payload options is empty', () => {
    const addSpy = vi.spyOn(HTMLButtonElement.prototype, 'addEventListener')
    const a = Object.assign(eventListener(() => { }), { __id: 'home.click' } as const)
    register({ click: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [], options: {} }))
    wireOnEvent(el)
    expect(addSpy).toHaveBeenCalledWith('click', expect.any(Function))
    addSpy.mockRestore()
  })
})

describe('wireOnEvent — skips invalid payloads', () => {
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

  it('skips when attribute value is empty', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', '')
    expect(() => wireOnEvent(el)).not.toThrow()
  })

  it('skips when the event name is empty (data-state-on-)', () => {
    const a = Object.assign(eventListener(() => { }), { __id: 'home.f' } as const)
    register({ f: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-', JSON.stringify({ id: 'home.f', args: [] }))
    expect(() => wireOnEvent(el)).not.toThrow()
  })

  it('skips data-state-on-mount (that attribute belongs to wireOnMount)', () => {
    const addSpy = vi.spyOn(HTMLButtonElement.prototype, 'addEventListener')
    const handler = vi.fn()
    const a = Object.assign(eventListener(handler), { __id: 'home.install' } as const)
    register({ install: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install', args: [] }))
    wireOnEvent(el)
    expect(addSpy).not.toHaveBeenCalled()
    expect(handler).not.toHaveBeenCalled()
    addSpy.mockRestore()
  })
})

describe('wireOnEvent — runtime guards', () => {
  it('skips when action is not found (still safe to click)', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'nonexistent', args: [] }))
    wireOnEvent(el)
    expect(() => el.dispatchEvent(new Event('click'))).not.toThrow()
  })

  it('skips when source is a signal (wrong kind)', () => {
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
    const action1 = Object.assign(eventListener((e: Event) => first(e)), { __id: 'home.click' } as const)
    const action2 = Object.assign(eventListener((e: Event) => second(e)), { __id: 'home.click' } as const)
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

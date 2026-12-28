// @vitest-environment jsdom
// src/runtime/wire/wireOnMount.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { wireOnMount } from './wireOnMount.ts'
import { register, clearRegistry } from '../registry.ts'
import { setEachState } from '../eachState.ts'
import { signal } from '../../fe/signal.ts'
import { mountListener } from '../../fe/mountListener.ts'
import type { EachItemAccessor, MountContext } from '../../types.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

function setupEachItem(el: Element, keyValue: string): Element {
  const wrapper = document.createElement('div')
  wrapper.setAttribute('data-state-each', 'test.list')
  wrapper.setAttribute('data-state-key', 'id')

  const eachItem = document.createElement('div')
  eachItem.setAttribute('data-each-item', keyValue)
  eachItem.appendChild(el)
  wrapper.appendChild(eachItem)
  document.body.appendChild(wrapper)

  setEachState(wrapper, {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records: new Map([
      [keyValue, { item: undefined, index: -1, elements: [eachItem], bindings: [] }],
    ]),
  })

  return wrapper
}

describe('wireOnMount — basic', () => {
  it('calls the action immediately with a MountContext', () => {
    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'home.install' } as const)
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install', beArgs: {} }))
    wireOnMount(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as MountContext
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
    expect(ctx.el).toBe(el)
    expect(ctx.beArgs).toEqual({})
    expect(ctx.feEachItem).toBeUndefined()
  })

  it('passes beArgs object from the payload into ctx.beArgs', () => {
    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'home.install' } as const)
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute(
      'data-state-on-mount',
      JSON.stringify({ id: 'home.install', beArgs: { greeting: 'hello', count: 42 } }),
    )
    wireOnMount(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as MountContext
    expect(ctx.beArgs).toEqual({ greeting: 'hello', count: 42 })
  })

  it('defaults beArgs to {} when missing from payload', () => {
    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'home.install' } as const)
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install' }))
    wireOnMount(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as MountContext
    expect(ctx.beArgs).toEqual({})
  })

  it('falls back to {} when beArgs is an array (defensive — old serialization)', () => {
    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'home.install' } as const)
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install', beArgs: ['old', 'array'] }))
    wireOnMount(el)

    const ctx = handler.mock.calls[0]![0] as MountContext
    expect(ctx.beArgs).toEqual({})
  })
})

describe('wireOnMount — feEachItem support', () => {
  it('resolves the current item as an EachItemAccessor via ctx.feEachItem', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'test.install' } as const)
    register({ install: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'test.install', beArgs: {}, feEachItem: true }))
    setupEachItem(el, 'a')

    wireOnMount(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as MountContext
    const feEachItem = ctx.feEachItem as EachItemAccessor<{ id: string; name: string }>
    expect(feEachItem()).toEqual({ id: 'a', name: 'Alice' })
    expect(feEachItem.__index).toBe(0)
    expect(feEachItem.__eachItemKey).toBe('a')
  })

  it('passes beArgs object alongside feEachItem', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'test.install' } as const)
    register({ install: a })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-on-mount',
      JSON.stringify({ id: 'test.install', beArgs: { key: 'value' }, feEachItem: true }),
    )
    setupEachItem(el, 'a')

    wireOnMount(el)

    const ctx = handler.mock.calls[0]![0] as MountContext
    const feEachItem = ctx.feEachItem as EachItemAccessor<{ id: string; name: string }>
    expect(feEachItem()).toEqual({ id: 'a', name: 'Alice' })
    expect(ctx.beArgs).toEqual({ key: 'value' })
  })

  it('skips firing when feEachItem resolution fails (no enclosing each)', () => {
    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'test.install' } as const)
    register({ install: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'test.install', beArgs: {}, feEachItem: true }))
    document.body.appendChild(el)

    wireOnMount(el)

    expect(handler).not.toHaveBeenCalled()
  })

  it('skips firing when the feEachItem was removed from the list', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'test.install' } as const)
    register({ install: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'test.install', beArgs: {}, feEachItem: true }))
    setupEachItem(el, 'a')

    list.set([])  // remove the item before wire
    wireOnMount(el)

    expect(handler).not.toHaveBeenCalled()
  })
})

describe('wireOnMount — invalid payloads', () => {
  it('skips invalid JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', 'not json')
    expect(() => wireOnMount(el)).not.toThrow()
  })

  it('skips non-object JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', '"string"')
    expect(() => wireOnMount(el)).not.toThrow()
  })

  it('skips when id is not a string', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 123, beArgs: {} }))
    expect(() => wireOnMount(el)).not.toThrow()
  })

  it('skips when the action is not found', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'nonexistent', beArgs: {} }))
    expect(() => wireOnMount(el)).not.toThrow()
  })

  it('skips when the source is a signal (wrong kind)', () => {
    const s = Object.assign(signal(0), { __id: 'home.num' } as const)
    register({ num: s })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.num', beArgs: {} }))
    expect(() => wireOnMount(el)).not.toThrow()
  })
})

// @vitest-environment jsdom
// src/runtime/wire/wireOnMount.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { wireOnMount } from './wireOnMount.ts'
import { register, clearRegistry } from '../registry.ts'
import { setEachState } from '../eachState.ts'
import { signal } from '../../fe/signal.ts'
import { mountListener } from '../../fe/mountListener.ts'
import type { MountContext } from '../../types.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

function setupRow(el: Element, keyValue: string): Element {
  const wrapper = document.createElement('div')
  wrapper.setAttribute('data-state-each', 'test.list')
  wrapper.setAttribute('data-state-key', 'id')

  const row = document.createElement('div')
  row.setAttribute('data-each-row', keyValue)
  row.appendChild(el)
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

describe('wireOnMount — basic', () => {
  it('calls the action immediately with a MountContext', () => {
    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'home.install' } as const)
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install', args: {} }))
    wireOnMount(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as MountContext
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
    expect(ctx.el).toBe(el)
    expect(ctx.args).toEqual({})
    expect(ctx.row).toBeUndefined()
  })

  it('passes args object from the payload into ctx.args', () => {
    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'home.install' } as const)
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute(
      'data-state-on-mount',
      JSON.stringify({ id: 'home.install', args: { greeting: 'hello', count: 42 } }),
    )
    wireOnMount(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as MountContext
    expect(ctx.args).toEqual({ greeting: 'hello', count: 42 })
  })

  it('defaults args to {} when missing from payload', () => {
    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'home.install' } as const)
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install' }))
    wireOnMount(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as MountContext
    expect(ctx.args).toEqual({})
  })

  it('falls back to {} when args is an array (defensive — old serialization)', () => {
    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'home.install' } as const)
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install', args: ['old', 'array'] }))
    wireOnMount(el)

    const ctx = handler.mock.calls[0]![0] as MountContext
    expect(ctx.args).toEqual({})
  })
})

describe('wireOnMount — row support', () => {
  it('resolves the current row item via ctx.row', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'test.install' } as const)
    register({ install: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'test.install', args: {}, row: true }))
    setupRow(el, 'a')

    wireOnMount(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as MountContext
    expect(ctx.row).toEqual({ id: 'a', name: 'Alice' })
  })

  it('passes args object alongside row', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'test.install' } as const)
    register({ install: a })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-on-mount',
      JSON.stringify({ id: 'test.install', args: { key: 'value' }, row: true }),
    )
    setupRow(el, 'a')

    wireOnMount(el)

    const ctx = handler.mock.calls[0]![0] as MountContext
    expect(ctx.row).toEqual({ id: 'a', name: 'Alice' })
    expect(ctx.args).toEqual({ key: 'value' })
  })

  it('skips firing when row resolution fails (no enclosing each)', () => {
    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'test.install' } as const)
    register({ install: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'test.install', args: {}, row: true }))
    document.body.appendChild(el)

    wireOnMount(el)

    expect(handler).not.toHaveBeenCalled()
  })

  it('skips firing when the row was removed from the list', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'test.install' } as const)
    register({ install: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'test.install', args: {}, row: true }))
    setupRow(el, 'a')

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
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 123, args: {} }))
    expect(() => wireOnMount(el)).not.toThrow()
  })

  it('skips when the action is not found', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'nonexistent', args: {} }))
    expect(() => wireOnMount(el)).not.toThrow()
  })

  it('skips when the source is a signal (wrong kind)', () => {
    const s = Object.assign(signal(0), { __id: 'home.num' } as const)
    register({ num: s })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.num', args: {} }))
    expect(() => wireOnMount(el)).not.toThrow()
  })
})

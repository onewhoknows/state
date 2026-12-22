// @vitest-environment jsdom

// src/runtime/wireOnMount.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { wireOnMount } from './wireOnMount.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'
import { eventListener } from '../../fe/eventListener.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireOnMount', () => {
  it('calls the action immediately with a MountContext', () => {
    const handler = vi.fn()
    const a = Object.assign(
      eventListener((ctx: any) => handler(ctx)),
      { __id: 'home.install' } as const,
    )
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install', args: [] }))
    wireOnMount(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0]
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
    expect(ctx.el).toBe(el)
  })

  it('passes args after the MountContext', () => {
    const handler = vi.fn()
    const a = Object.assign(
      eventListener((ctx: any, x: string) => handler(ctx, x)),
      { __id: 'home.install' } as const,
    )
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install', args: ['hello'] }))
    wireOnMount(el)

    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0]![1]).toBe('hello')
  })

  it('defaults args to [] when missing', () => {
    const handler = vi.fn()
    const a = Object.assign(eventListener(handler), { __id: 'home.install' } as const)
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install' }))
    wireOnMount(el)
    expect(handler).toHaveBeenCalledTimes(1)
  })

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
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 123, args: [] }))
    expect(() => wireOnMount(el)).not.toThrow()
  })

  it('skips when action not found', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'nonexistent', args: [] }))
    expect(() => wireOnMount(el)).not.toThrow()
  })

  it('skips when source is a signal (wrong kind)', () => {
    const s = Object.assign(signal(0), { __id: 'home.num' } as const)
    register({ num: s })
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.num', args: [] }))
    expect(() => wireOnMount(el)).not.toThrow()
  })
})

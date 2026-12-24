// @vitest-environment jsdom
// src/runtime/wire/wireOnMount.test.ts

import { signal } from '../../fe/signal.ts'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { wireOnMount } from './wireOnMount.ts'
import { register, clearRegistry } from '../registry.ts'
import { mountListener } from '../../fe/mountListener.ts'
import type { MountContext } from '../../fe/types.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireOnMount', () => {
  it('calls the action immediately with a MountContext', () => {
    const handler = vi.fn()
    const a = Object.assign(
      mountListener((ctx) => handler(ctx)),
      { __id: 'home.install' } as const,
    )
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install', args: [] }))
    wireOnMount(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as MountContext
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
    expect(ctx.el).toBe(el)
    expect(ctx.args).toEqual([])
  })

  it('passes args from the payload into ctx.args', () => {
    const handler = vi.fn()
    const a = Object.assign(
      mountListener((ctx) => handler(ctx)),
      { __id: 'home.install' } as const,
    )
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install', args: ['hello'] }))
    wireOnMount(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as MountContext
    expect(ctx.args).toEqual(['hello'])
  })

  it('defaults args to [] when missing from payload', () => {
    const handler = vi.fn()
    const a = Object.assign(mountListener(handler), { __id: 'home.install' } as const)
    register({ install: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install' }))
    wireOnMount(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as MountContext
    expect(ctx.args).toEqual([])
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

  it('skips when the action is not found', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'nonexistent', args: [] }))
    expect(() => wireOnMount(el)).not.toThrow()
  })

  it('skips when the source is a signal (wrong kind)', () => {
    const s = Object.assign(signal(0), { __id: 'home.num' } as const)
    register({ num: s })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.num', args: [] }))
    expect(() => wireOnMount(el)).not.toThrow()
  })
})

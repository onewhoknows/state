// @vitest-environment jsdom
// src/testing/invokeListener.test.ts

import { describe, it, expect, vi } from 'vitest'
import { eventListener } from '../fe/eventListener.ts'
import { invokeListener } from './invokeListener.ts'
import { makeEvent } from './makeEvent.ts'
import type { EventContext, EachItemAccessor } from '../types.ts'

type Calc = { id: string; sum: number }

describe('invokeListener — basic invocation', () => {
  it('calls the listener once with a default EventContext', () => {
    const fn = vi.fn()
    const act = eventListener(fn)
    invokeListener(act)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('ctx has __isEventContext true', () => {
    const fn = vi.fn()
    const act = eventListener(fn)
    invokeListener(act)
    expect(fn.mock.calls[0]![0].__isEventContext).toBe(true)
  })

  it('defaults to a real Event instance', () => {
    const fn = vi.fn()
    const act = eventListener(fn)
    invokeListener(act)
    const ctx = fn.mock.calls[0]![0] as EventContext
    expect(ctx.event).toBeInstanceOf(Event)
    expect(ctx.event.type).toBe('click')
  })

  it('defaults el to a fresh div', () => {
    const fn = vi.fn()
    const act = eventListener(fn)
    invokeListener(act)
    const ctx = fn.mock.calls[0]![0] as EventContext
    expect(ctx.el).toBeInstanceOf(Element)
    expect(ctx.el.tagName).toBe('DIV')
  })

  it('defaults beArgs to an empty object', () => {
    const fn = vi.fn()
    const act = eventListener(fn)
    invokeListener(act)
    const ctx = fn.mock.calls[0]![0] as EventContext
    expect(ctx.beArgs).toEqual({})
  })

  it('defaults feEachItem to undefined', () => {
    const fn = vi.fn()
    const act = eventListener(fn)
    invokeListener(act)
    const ctx = fn.mock.calls[0]![0] as EventContext
    expect(ctx.feEachItem).toBeUndefined()
  })

  it('populates doc / win / html / body from current DOM', () => {
    const fn = vi.fn()
    const act = eventListener(fn)
    invokeListener(act)
    const ctx = fn.mock.calls[0]![0] as EventContext
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
  })
})

describe('invokeListener — returns built context', () => {
  it('returns the same ctx the listener received', () => {
    const fn = vi.fn()
    const act = eventListener(fn)
    const returned = invokeListener(act)
    expect(returned).toBe(fn.mock.calls[0]![0])
  })

  it('returned ctx exposes el / event / beArgs / feEachItem', () => {
    const act = eventListener(() => { })
    const ctx = invokeListener(act)
    expect('el' in ctx).toBe(true)
    expect('event' in ctx).toBe(true)
    expect('beArgs' in ctx).toBe(true)
  })
})

describe('invokeListener — beArgs override', () => {
  it('passes beArgs through to the listener', () => {
    const fn = vi.fn()
    const act = eventListener<{ beArgs: { way: 'up' | 'down' } }>(fn)
    invokeListener(act, { beArgs: { way: 'up' } })
    expect(fn.mock.calls[0]![0].beArgs).toEqual({ way: 'up' })
  })

  it('returns the ctx with beArgs populated', () => {
    const act = eventListener<{ beArgs: { x: number } }>(() => { })
    const ctx = invokeListener(act, { beArgs: { x: 42 } })
    expect(ctx.beArgs).toEqual({ x: 42 })
  })

  it('preserves beArgs reference (no copy)', () => {
    const beArgs = { x: 1 }
    const act = eventListener(() => { })
    const ctx = invokeListener(act, { beArgs })
    expect(ctx.beArgs).toBe(beArgs)
  })
})

describe('invokeListener — el override', () => {
  it('passes custom el through', () => {
    const fn = vi.fn()
    const act = eventListener<{ el: HTMLFormElement }>(fn)
    const form = document.createElement('form')
    invokeListener(act, { el: form })
    expect(fn.mock.calls[0]![0].el).toBe(form)
  })

  it('doc / win / html / body still reflect the global DOM, not the el', () => {
    const fn = vi.fn()
    const act = eventListener(fn)
    const el = document.createElement('section')
    invokeListener(act, { el })
    const ctx = fn.mock.calls[0]![0] as EventContext
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.body).toBe(document.body)
  })
})

describe('invokeListener — event override', () => {
  it('passes a custom event through', () => {
    const fn = vi.fn()
    const act = eventListener(fn)
    const event = makeEvent('submit')
    invokeListener(act, { event })
    const ctx = fn.mock.calls[0]![0] as EventContext
    expect(ctx.event).toBe(event)
    expect(ctx.event.type).toBe('submit')
  })

  it('a listener that calls preventDefault invokes the spy', () => {
    const preventDefault = vi.fn()
    const act = eventListener(({ event }) => { event.preventDefault() })
    invokeListener(act, { event: makeEvent('submit', { preventDefault }) })
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })
})

describe('invokeListener — feEachItem auto-wrap', () => {
  it('wraps a raw item into an EachItemAccessor', () => {
    const fn = vi.fn()
    const act = eventListener<{ feEachItem: Calc }>(fn)
    invokeListener(act, { feEachItem: { id: 'a', sum: 5 } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(typeof accessor).toBe('function')
    expect(accessor()).toEqual({ id: 'a', sum: 5 })
  })

  it('accessor exposes __kind "feEachItem"', () => {
    const fn = vi.fn()
    const act = eventListener<{ feEachItem: Calc }>(fn)
    invokeListener(act, { feEachItem: { id: 'a', sum: 5 } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(accessor.__kind).toBe('feEachItem')
  })

  it('uses item.id as __eachItemKey (string)', () => {
    const fn = vi.fn()
    const act = eventListener<{ feEachItem: Calc }>(fn)
    invokeListener(act, { feEachItem: { id: 'abc', sum: 5 } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(accessor.__eachItemKey).toBe('abc')
  })

  it('uses item.id as __eachItemKey (numeric)', () => {
    const fn = vi.fn()
    const act = eventListener<{ feEachItem: { id: number; name: string } }>(fn)
    invokeListener(act, { feEachItem: { id: 42, name: 'X' } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<{ id: number; name: string }>
    expect(accessor.__eachItemKey).toBe('42')
  })

  it('falls back to __KEY__ when the item has no id', () => {
    const fn = vi.fn()
    const act = eventListener<{ feEachItem: { value: string } }>(fn)
    invokeListener(act, { feEachItem: { value: 'hi' } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<{ value: string }>
    expect(accessor.__eachItemKey).toBe('__KEY__')
  })

  it('defaults __index to 0', () => {
    const fn = vi.fn()
    const act = eventListener<{ feEachItem: Calc }>(fn)
    invokeListener(act, { feEachItem: { id: 'a', sum: 5 } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(accessor.__index).toBe(0)
  })

  it('respects index override', () => {
    const fn = vi.fn()
    const act = eventListener<{ feEachItem: Calc }>(fn)
    invokeListener(act, { feEachItem: { id: 'a', sum: 5 }, index: 3 })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(accessor.__index).toBe(3)
  })

  it('accessor supports field access via row(field).get()', () => {
    const fn = vi.fn()
    const act = eventListener<{ feEachItem: Calc }>(fn)
    invokeListener(act, { feEachItem: { id: 'a', sum: 5 } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(accessor('sum').get()).toBe(5)
    expect(accessor('id').get()).toBe('a')
  })
})

describe('invokeListener — feEachItem explicit accessor', () => {
  it('passes an explicit accessor through unchanged', () => {
    const fn = vi.fn()
    const act = eventListener<{ feEachItem: Calc }>(fn)
    const fakeAccessor = Object.assign(() => ({ id: 'x', sum: 1 }), {
      __kind: 'feEachItem' as const,
      __eachItemKey: 'x',
      __index: 7,
    }) as unknown as EachItemAccessor<Calc>

    invokeListener(act, { feEachItem: fakeAccessor })

    expect(fn.mock.calls[0]![0].feEachItem).toBe(fakeAccessor)
  })

  it('does not double-wrap when an accessor is provided', () => {
    const fn = vi.fn()
    const act = eventListener<{ feEachItem: Calc }>(fn)
    const fakeAccessor = Object.assign(() => ({ id: 'x', sum: 1 }), {
      __kind: 'feEachItem' as const,
      __eachItemKey: 'x',
      __index: 7,
    }) as unknown as EachItemAccessor<Calc>

    invokeListener(act, { feEachItem: fakeAccessor, index: 99 })

    // Index override is ignored for explicit accessors — the accessor
    // carries its own __index which is passed through unchanged.
    const received = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(received.__index).toBe(7)
  })
})

describe('invokeListener — type-level inference', () => {
  it('accepts a valid beArgs shape', () => {
    const act = eventListener<{ beArgs: { way: 'up' | 'down' } }>(() => { })
    expect(() => invokeListener(act, { beArgs: { way: 'up' } })).not.toThrow()
  })

  it('rejects an invalid beArgs value', () => {
    const act = eventListener<{ beArgs: { way: 'up' | 'down' } }>(() => { })
    // @ts-expect-error — 'sideways' is not assignable to 'up' | 'down'
    invokeListener(act, { beArgs: { way: 'sideways' } })
  })

  it('rejects an invalid feEachItem shape', () => {
    const act = eventListener<{ feEachItem: Calc }>(() => { })
    // @ts-expect-error — missing required fields (id, sum)
    invokeListener(act, { feEachItem: { wrong: 'shape' } })
  })

  it('accepts a valid feEachItem shape', () => {
    const act = eventListener<{ feEachItem: Calc }>(() => { })
    expect(() => invokeListener(act, { feEachItem: { id: 'a', sum: 5 } })).not.toThrow()
  })

  it('allows invoking with no overrides for a spec-less listener', () => {
    const act = eventListener(() => { })
    expect(() => invokeListener(act)).not.toThrow()
  })
})

describe('invokeListener — multiple invocations', () => {
  it('each call gets its own context', () => {
    const fn = vi.fn()
    const act = eventListener(fn)
    const c1 = invokeListener(act)
    const c2 = invokeListener(act)
    expect(c1).not.toBe(c2)
  })

  it('each call gets its own event instance', () => {
    const fn = vi.fn()
    const act = eventListener(fn)
    invokeListener(act)
    invokeListener(act)
    expect(fn.mock.calls[0]![0].event).not.toBe(fn.mock.calls[1]![0].event)
  })

  it('each call gets its own default el', () => {
    const fn = vi.fn()
    const act = eventListener(fn)
    invokeListener(act)
    invokeListener(act)
    expect(fn.mock.calls[0]![0].el).not.toBe(fn.mock.calls[1]![0].el)
  })
})

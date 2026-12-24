// @vitest-environment jsdom
// src/fe/eventListener.test.ts

import { describe, it, expect, expectTypeOf, vi } from 'vitest'
import { eventListener } from './eventListener.ts'
import type { EventContext, EventWith } from './types.ts'

// ─── helpers ─────────────────────────────────────────────────────────

function makeEvent(target: Element | null = null): Event {
  const event = new Event('click')
  if (target !== null) {
    Object.defineProperty(event, 'currentTarget', { value: target, configurable: true })
  }
  return event
}

// ─── shape ───────────────────────────────────────────────────────────

describe('eventListener — shape', () => {
  it('returns a callable with __kind "action"', () => {
    const a = eventListener(() => { })
    expect(a.__kind).toBe('action')
    expect(typeof a).toBe('function')
  })
})

// ─── context passed to fn ────────────────────────────────────────────

describe('eventListener — context', () => {
  it('passes a full EventContext with all fields', () => {
    const fn = vi.fn()
    const a = eventListener(fn)
    const target = document.createElement('button')
    const event = makeEvent(target)

    a(event as any, { row: undefined, args: [] })

    expect(fn).toHaveBeenCalledTimes(1)
    const ctx = fn.mock.calls[0]![0] as EventContext
    expect(ctx.event).toBe(event)
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
    expect(ctx.el).toBe(target)
    expect(ctx.row).toBeUndefined()
    expect(ctx.args).toEqual([])
  })

  it('passes row through from the bag', () => {
    const fn = vi.fn()
    const a = eventListener<{ row: { id: string } }>(fn)
    const row = { id: 'abc' }
    const event = makeEvent(document.createElement('button'))

    a(event as any, { row, args: [] })

    const ctx = fn.mock.calls[0]![0] as EventContext
    expect(ctx.row).toBe(row)
  })

  it('passes args through from the bag', () => {
    const fn = vi.fn()
    const a = eventListener<{ args: [string, number] }>(fn)
    const event = makeEvent(document.createElement('button'))

    a(event as any, { row: undefined, args: ['hello', 42] })

    const ctx = fn.mock.calls[0]![0] as EventContext
    expect(ctx.args).toEqual(['hello', 42])
  })

  it('passes row and args together from the bag', () => {
    const fn = vi.fn()
    const a = eventListener<{ row: { id: string }; args: [number] }>(fn)
    const row = { id: 'abc' }
    const event = makeEvent(document.createElement('button'))

    a(event as any, { row, args: [42] })

    const ctx = fn.mock.calls[0]![0] as EventContext
    expect(ctx.row).toBe(row)
    expect(ctx.args).toEqual([42])
  })
})

// ─── el resolution ───────────────────────────────────────────────────

describe('eventListener — el resolution', () => {
  it('uses event.currentTarget as el when present', () => {
    const fn = vi.fn()
    const a = eventListener(fn)
    const button = document.createElement('button')
    const event = makeEvent(button)

    a(event as any, { row: undefined, args: [] })

    const ctx = fn.mock.calls[0]![0] as EventContext
    expect(ctx.el).toBe(button)
  })

  it('falls back to documentElement when currentTarget is null', () => {
    const fn = vi.fn()
    const a = eventListener(fn)
    const event = new Event('click') // currentTarget defaults to null

    a(event as any, { row: undefined, args: [] })

    const ctx = fn.mock.calls[0]![0] as EventContext
    expect(ctx.el).toBe(document.documentElement)
  })
})

// ─── async callbacks ─────────────────────────────────────────────────

describe('eventListener — async', () => {
  it('handles async callbacks without error', async () => {
    const fn = vi.fn(async () => {
      await Promise.resolve()
      return 1
    })
    const a = eventListener(fn)
    const event = makeEvent(document.createElement('button'))

    a(event as any, { row: undefined, args: [] })

    expect(fn).toHaveBeenCalledTimes(1)
    await Promise.resolve()
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

// ─── error propagation ──────────────────────────────────────────────

describe('eventListener — error propagation', () => {
  it('propagates errors thrown by fn', () => {
    const a = eventListener(() => {
      throw new Error('boom')
    })
    const event = makeEvent()

    expect(() => a(event as any, { row: undefined, args: [] })).toThrow('boom')
  })
})

// ─── multiple invocations ────────────────────────────────────────────

describe('eventListener — multiple invocations', () => {
  it('calls fn once per invocation with the corresponding event', () => {
    const fn = vi.fn()
    const a = eventListener(fn)
    const event1 = makeEvent(document.createElement('button'))
    const event2 = makeEvent(document.createElement('button'))

    a(event1 as any, { row: undefined, args: [] })
    a(event2 as any, { row: undefined, args: [] })

    expect(fn).toHaveBeenCalledTimes(2)
    expect(fn.mock.calls[0]![0].event).toBe(event1)
    expect(fn.mock.calls[1]![0].event).toBe(event2)
  })

  it('produces a fresh context object per call', () => {
    const fn = vi.fn()
    const a = eventListener(fn)
    const event1 = makeEvent(document.createElement('button'))
    const event2 = makeEvent(document.createElement('button'))

    a(event1 as any, { row: undefined, args: [] })
    a(event2 as any, { row: undefined, args: [] })

    const ctx1 = fn.mock.calls[0]![0]
    const ctx2 = fn.mock.calls[1]![0]
    expect(ctx1).not.toBe(ctx2)
  })
})

// ─── spec generics (type tests) ──────────────────────────────────────

describe('eventListener — spec generics', () => {
  it('no spec → all defaults (row: unknown, el: Element, args: unknown[])', () => {
    let captured: EventContext | undefined
    const a = eventListener((ctx) => {
      captured = ctx
      expectTypeOf(ctx.row).toEqualTypeOf<unknown>()
      expectTypeOf(ctx.el).toEqualTypeOf<Element>()
      expectTypeOf(ctx.args).toEqualTypeOf<unknown[]>()
      expectTypeOf(ctx.event).toEqualTypeOf<EventWith<Element>>()
    })
    a(makeEvent() as any, { row: undefined, args: [] })
    expect(captured).toBeDefined()
  })

  it('spec with row → ctx.row typed, el/args still default', () => {
    type Item = { id: string; sum: number }
    let captured: EventContext | undefined
    const a = eventListener<{ row: Item }>((ctx) => {
      captured = ctx
      expectTypeOf(ctx.row).toEqualTypeOf<Item>()
      expectTypeOf(ctx.el).toEqualTypeOf<Element>()
      expectTypeOf(ctx.args).toEqualTypeOf<unknown[]>()
    })
    a(makeEvent() as any, { row: { id: 'abc', sum: 5 }, args: [] })
    expect(captured).toBeDefined()
  })

  it('spec with el → ctx.el and ctx.event typed by element type', () => {
    let captured: EventContext | undefined
    const a = eventListener<{ el: HTMLButtonElement }>((ctx) => {
      captured = ctx
      expectTypeOf(ctx.el).toEqualTypeOf<HTMLButtonElement>()
      expectTypeOf(ctx.event).toEqualTypeOf<EventWith<HTMLButtonElement>>()
    })
    a(makeEvent(document.createElement('button')) as any, { row: undefined, args: [] })
    expect(captured).toBeDefined()
  })

  it('spec with args → ctx.args typed by tuple', () => {
    let captured: EventContext | undefined
    const a = eventListener<{ args: [string, number] }>((ctx) => {
      captured = ctx
      expectTypeOf(ctx.args).toEqualTypeOf<[string, number]>()
    })
    a(makeEvent() as any, { row: undefined, args: ['hello', 42] })
    expect(captured).toBeDefined()
  })

  it('combined spec → all parts typed', () => {
    type Item = { id: string }
    let captured: EventContext | undefined
    const a = eventListener<{ row: Item; el: HTMLButtonElement; args: [number] }>((ctx) => {
      captured = ctx
      expectTypeOf(ctx.row).toEqualTypeOf<Item>()
      expectTypeOf(ctx.el).toEqualTypeOf<HTMLButtonElement>()
      expectTypeOf(ctx.args).toEqualTypeOf<[number]>()
      expectTypeOf(ctx.event).toEqualTypeOf<EventWith<HTMLButtonElement>>()
    })
    a(
      makeEvent(document.createElement('button')) as any,
      { row: { id: 'x' }, args: [7] },
    )
    expect(captured).toBeDefined()
  })
})
                            
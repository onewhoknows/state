// @vitest-environment jsdom
// src/testing/invokeMountListener.test.ts

import { describe, it, expect, vi } from 'vitest'
import { mountListener } from '../fe/mountListener.ts'
import { invokeMountListener } from './invokeMountListener.ts'
import type { MountContext, EachItemAccessor } from '../types.ts'

type Calc = { id: string; sum: number }

describe('invokeMountListener — basic invocation', () => {
  it('calls the listener once with a default MountContext', () => {
    const fn = vi.fn()
    const act = mountListener(fn)
    invokeMountListener(act)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('ctx has __isMountContext true', () => {
    const fn = vi.fn()
    const act = mountListener(fn)
    invokeMountListener(act)
    expect(fn.mock.calls[0]![0].__isMountContext).toBe(true)
  })

  it('has no event field (MountContext)', () => {
    const fn = vi.fn()
    const act = mountListener(fn)
    invokeMountListener(act)
    const ctx = fn.mock.calls[0]![0] as MountContext
    expect('event' in ctx).toBe(false)
  })

  it('defaults el to a fresh div', () => {
    const fn = vi.fn()
    const act = mountListener(fn)
    invokeMountListener(act)
    const ctx = fn.mock.calls[0]![0] as MountContext
    expect(ctx.el).toBeInstanceOf(Element)
    expect(ctx.el.tagName).toBe('DIV')
  })

  it('defaults beArgs to an empty object', () => {
    const fn = vi.fn()
    const act = mountListener(fn)
    invokeMountListener(act)
    const ctx = fn.mock.calls[0]![0] as MountContext
    expect(ctx.beArgs).toEqual({})
  })

  it('defaults feEachItem to undefined', () => {
    const fn = vi.fn()
    const act = mountListener(fn)
    invokeMountListener(act)
    const ctx = fn.mock.calls[0]![0] as MountContext
    expect(ctx.feEachItem).toBeUndefined()
  })

  it('populates doc / win / html / body from current DOM', () => {
    const fn = vi.fn()
    const act = mountListener(fn)
    invokeMountListener(act)
    const ctx = fn.mock.calls[0]![0] as MountContext
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
  })
})

describe('invokeMountListener — returns built context', () => {
  it('returns the same ctx the listener received', () => {
    const fn = vi.fn()
    const act = mountListener(fn)
    const returned = invokeMountListener(act)
    expect(returned).toBe(fn.mock.calls[0]![0])
  })
})

describe('invokeMountListener — beArgs override', () => {
  it('passes beArgs through to the listener', () => {
    const fn = vi.fn()
    const act = mountListener<{ beArgs: { greeting: string } }>(fn)
    invokeMountListener(act, { beArgs: { greeting: 'hello' } })
    expect(fn.mock.calls[0]![0].beArgs).toEqual({ greeting: 'hello' })
  })

  it('preserves beArgs reference (no copy)', () => {
    const beArgs = { greeting: 'hello' }
    const act = mountListener(() => { })
    const ctx = invokeMountListener(act, { beArgs })
    expect(ctx.beArgs).toBe(beArgs)
  })
})

describe('invokeMountListener — el override', () => {
  it('passes custom el through', () => {
    const fn = vi.fn()
    const act = mountListener<{ el: HTMLElement }>(fn)
    const el = document.createElement('section')
    invokeMountListener(act, { el })
    expect(fn.mock.calls[0]![0].el).toBe(el)
  })
})

describe('invokeMountListener — feEachItem auto-wrap', () => {
  it('wraps a raw item into an EachItemAccessor', () => {
    const fn = vi.fn()
    const act = mountListener<{ feEachItem: Calc }>(fn)
    invokeMountListener(act, { feEachItem: { id: 'a', sum: 5 } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(typeof accessor).toBe('function')
    expect(accessor()).toEqual({ id: 'a', sum: 5 })
  })

  it('uses item.id as __eachItemKey', () => {
    const fn = vi.fn()
    const act = mountListener<{ feEachItem: Calc }>(fn)
    invokeMountListener(act, { feEachItem: { id: 'abc', sum: 5 } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(accessor.__eachItemKey).toBe('abc')
  })

  it('falls back to __KEY__ when the item has no id', () => {
    const fn = vi.fn()
    const act = mountListener<{ feEachItem: { value: string } }>(fn)
    invokeMountListener(act, { feEachItem: { value: 'hi' } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<{ value: string }>
    expect(accessor.__eachItemKey).toBe('__KEY__')
  })

  it('defaults __index to 0', () => {
    const fn = vi.fn()
    const act = mountListener<{ feEachItem: Calc }>(fn)
    invokeMountListener(act, { feEachItem: { id: 'a', sum: 5 } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(accessor.__index).toBe(0)
  })

  it('respects index override', () => {
    const fn = vi.fn()
    const act = mountListener<{ feEachItem: Calc }>(fn)
    invokeMountListener(act, { feEachItem: { id: 'a', sum: 5 }, index: 3 })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(accessor.__index).toBe(3)
  })
})

describe('invokeMountListener — feEachItem explicit accessor', () => {
  it('passes an explicit accessor through unchanged', () => {
    const fn = vi.fn()
    const act = mountListener<{ feEachItem: Calc }>(fn)
    const fakeAccessor = Object.assign(() => ({ id: 'x', sum: 1 }), {
      __kind: 'feEachItem' as const,
      __eachItemKey: 'x',
      __index: 7,
    }) as unknown as EachItemAccessor<Calc>

    invokeMountListener(act, { feEachItem: fakeAccessor })

    expect(fn.mock.calls[0]![0].feEachItem).toBe(fakeAccessor)
  })
})

describe('invokeMountListener — type-level inference', () => {
  it('rejects an invalid beArgs value', () => {
    const act = mountListener<{ beArgs: { a: number } }>(() => { })
    // @ts-expect-error — 'not a number' is not assignable to number
    invokeMountListener(act, { beArgs: { a: 'not a number' } })
  })

  it('rejects an invalid feEachItem shape', () => {
    const act = mountListener<{ feEachItem: Calc }>(() => { })
    // @ts-expect-error — missing required fields
    invokeMountListener(act, { feEachItem: { wrong: 'shape' } })
  })

  it('accepts a valid feEachItem shape', () => {
    const act = mountListener<{ feEachItem: Calc }>(() => { })
    expect(() => invokeMountListener(act, { feEachItem: { id: 'a', sum: 5 } })).not.toThrow()
  })
})

describe('invokeMountListener — multiple invocations', () => {
  it('each call gets its own context', () => {
    const fn = vi.fn()
    const act = mountListener(fn)
    const c1 = invokeMountListener(act)
    const c2 = invokeMountListener(act)
    expect(c1).not.toBe(c2)
  })

  it('each call gets its own default el', () => {
    const fn = vi.fn()
    const act = mountListener(fn)
    invokeMountListener(act)
    invokeMountListener(act)
    expect(fn.mock.calls[0]![0].el).not.toBe(fn.mock.calls[1]![0].el)
  })
})

// @vitest-environment jsdom
// src/testing/invokeChangeListener.test.ts

import { describe, it, expect, vi } from 'vitest'
import { changeListener } from '../fe/changeListener.ts'
import { invokeChangeListener } from './invokeChangeListener.ts'
import type { ChangeContext, EachItemAccessor } from '../types.ts'

type Calc = { id: string; sum: number }

describe('invokeChangeListener — basic invocation', () => {
  it('calls the listener once with a default ChangeContext', () => {
    const fn = vi.fn()
    const act = changeListener(fn)
    invokeChangeListener(act)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('ctx has __isChangeContext true', () => {
    const fn = vi.fn()
    const act = changeListener(fn)
    invokeChangeListener(act)
    expect(fn.mock.calls[0]![0].__isChangeContext).toBe(true)
  })

  it('has no event field (ChangeContext)', () => {
    const fn = vi.fn()
    const act = changeListener(fn)
    invokeChangeListener(act)
    const ctx = fn.mock.calls[0]![0] as ChangeContext
    expect('event' in ctx).toBe(false)
  })

  it('defaults el to a fresh div', () => {
    const fn = vi.fn()
    const act = changeListener(fn)
    invokeChangeListener(act)
    const ctx = fn.mock.calls[0]![0] as ChangeContext
    expect(ctx.el).toBeInstanceOf(Element)
    expect(ctx.el.tagName).toBe('DIV')
  })

  it('defaults beArgs to an empty object', () => {
    const fn = vi.fn()
    const act = changeListener(fn)
    invokeChangeListener(act)
    const ctx = fn.mock.calls[0]![0] as ChangeContext
    expect(ctx.beArgs).toEqual({})
  })

  it('defaults feEachItem to undefined', () => {
    const fn = vi.fn()
    const act = changeListener(fn)
    invokeChangeListener(act)
    const ctx = fn.mock.calls[0]![0] as ChangeContext
    expect(ctx.feEachItem).toBeUndefined()
  })

  it('populates doc / win / html / body from current DOM', () => {
    const fn = vi.fn()
    const act = changeListener(fn)
    invokeChangeListener(act)
    const ctx = fn.mock.calls[0]![0] as ChangeContext
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
  })
})

describe('invokeChangeListener — returns built context', () => {
  it('returns the same ctx the listener received', () => {
    const fn = vi.fn()
    const act = changeListener(fn)
    const returned = invokeChangeListener(act)
    expect(returned).toBe(fn.mock.calls[0]![0])
  })
})

describe('invokeChangeListener — beArgs override', () => {
  it('passes beArgs through to the listener', () => {
    const fn = vi.fn()
    const act = changeListener<{ beArgs: { prefix: string } }>(fn)
    invokeChangeListener(act, { beArgs: { prefix: 'Total:' } })
    expect(fn.mock.calls[0]![0].beArgs).toEqual({ prefix: 'Total:' })
  })

  it('preserves beArgs reference (no copy)', () => {
    const beArgs = { prefix: 'Total:' }
    const act = changeListener(() => { })
    const ctx = invokeChangeListener(act, { beArgs })
    expect(ctx.beArgs).toBe(beArgs)
  })
})

describe('invokeChangeListener — el override', () => {
  it('passes custom el through', () => {
    const fn = vi.fn()
    const act = changeListener<{ el: HTMLElement }>(fn)
    const el = document.createElement('div')
    invokeChangeListener(act, { el })
    expect(fn.mock.calls[0]![0].el).toBe(el)
  })
})

describe('invokeChangeListener — feEachItem auto-wrap', () => {
  it('wraps a raw item into an EachItemAccessor', () => {
    const fn = vi.fn()
    const act = changeListener<{ feEachItem: Calc }>(fn)
    invokeChangeListener(act, { feEachItem: { id: 'a', sum: 5 } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(typeof accessor).toBe('function')
    expect(accessor()).toEqual({ id: 'a', sum: 5 })
  })

  it('uses item.id as __eachItemKey', () => {
    const fn = vi.fn()
    const act = changeListener<{ feEachItem: Calc }>(fn)
    invokeChangeListener(act, { feEachItem: { id: 'abc', sum: 5 } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(accessor.__eachItemKey).toBe('abc')
  })

  it('falls back to __KEY__ when the item has no id', () => {
    const fn = vi.fn()
    const act = changeListener<{ feEachItem: { value: string } }>(fn)
    invokeChangeListener(act, { feEachItem: { value: 'hi' } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<{ value: string }>
    expect(accessor.__eachItemKey).toBe('__KEY__')
  })

  it('defaults __index to 0', () => {
    const fn = vi.fn()
    const act = changeListener<{ feEachItem: Calc }>(fn)
    invokeChangeListener(act, { feEachItem: { id: 'a', sum: 5 } })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(accessor.__index).toBe(0)
  })

  it('respects index override', () => {
    const fn = vi.fn()
    const act = changeListener<{ feEachItem: Calc }>(fn)
    invokeChangeListener(act, { feEachItem: { id: 'a', sum: 5 }, index: 3 })

    const accessor = fn.mock.calls[0]![0].feEachItem as EachItemAccessor<Calc>
    expect(accessor.__index).toBe(3)
  })
})

describe('invokeChangeListener — feEachItem explicit accessor', () => {
  it('passes an explicit accessor through unchanged', () => {
    const fn = vi.fn()
    const act = changeListener<{ feEachItem: Calc }>(fn)
    const fakeAccessor = Object.assign(() => ({ id: 'x', sum: 1 }), {
      __kind: 'feEachItem' as const,
      __eachItemKey: 'x',
      __index: 7,
    }) as unknown as EachItemAccessor<Calc>

    invokeChangeListener(act, { feEachItem: fakeAccessor })

    expect(fn.mock.calls[0]![0].feEachItem).toBe(fakeAccessor)
  })
})

describe('invokeChangeListener — type-level inference', () => {
  it('rejects an invalid beArgs value', () => {
    const act = changeListener<{ beArgs: { prefix: 'Total:' | 'Sum:' } }>(() => { })
    // @ts-expect-error — 'Wrong:' is not assignable to 'Total:' | 'Sum:'
    invokeChangeListener(act, { beArgs: { prefix: 'Wrong:' } })
  })

  it('rejects an invalid feEachItem shape', () => {
    const act = changeListener<{ feEachItem: Calc }>(() => { })
    // @ts-expect-error — missing required fields
    invokeChangeListener(act, { feEachItem: { wrong: 'shape' } })
  })

  it('accepts a valid beArgs + feEachItem combination', () => {
    const act = changeListener<{
      beArgs: { prefix: string }
      feEachItem: Calc
    }>(() => { })
    expect(() =>
      invokeChangeListener(act, {
        feEachItem: { id: 'a', sum: 5 },
        beArgs: { prefix: 'Total:' },
      }),
    ).not.toThrow()
  })
})

describe('invokeChangeListener — multiple invocations', () => {
  it('each call gets its own context', () => {
    const fn = vi.fn()
    const act = changeListener(fn)
    const c1 = invokeChangeListener(act)
    const c2 = invokeChangeListener(act)
    expect(c1).not.toBe(c2)
  })

  it('each call gets its own default el', () => {
    const fn = vi.fn()
    const act = changeListener(fn)
    invokeChangeListener(act)
    invokeChangeListener(act)
    expect(fn.mock.calls[0]![0].el).not.toBe(fn.mock.calls[1]![0].el)
  })
})

// @vitest-environment jsdom
// src/testing/makeClickContext.test.ts

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { makeClickContext } from './makeClickContext.ts'
import { eventListener } from '../fe/eventListener.ts'
import { invokeListener } from './invokeListener.ts'
import type { EventContext } from '../types.ts'

describe('makeClickContext — return shape', () => {
  it('returns { ctx, event, preventDefault, stopPropagation }', () => {
    const result = makeClickContext()
    expect(result).toHaveProperty('ctx')
    expect(result).toHaveProperty('event')
    expect(result).toHaveProperty('preventDefault')
    expect(result).toHaveProperty('stopPropagation')
  })

  it('ctx has __isEventContext: true', () => {
    expect(makeClickContext().ctx.__isEventContext).toBe(true)
  })

  it('event.type is "click"', () => {
    expect(makeClickContext().event.type).toBe('click')
  })

  it('preventDefault and stopPropagation are mock functions', () => {
    const { preventDefault, stopPropagation } = makeClickContext()
    expect(vi.isMockFunction(preventDefault)).toBe(true)
    expect(vi.isMockFunction(stopPropagation)).toBe(true)
  })

  it('preventDefault is wired to the event', () => {
    const { event, preventDefault } = makeClickContext()
    event.preventDefault()
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })

  it('stopPropagation is wired to the event', () => {
    const { event, stopPropagation } = makeClickContext()
    event.stopPropagation()
    expect(stopPropagation).toHaveBeenCalledTimes(1)
  })
})

describe('makeClickContext — defaults', () => {
  it('default el is a fake button', () => {
    const { ctx } = makeClickContext()
    expect(ctx.el.tagName).toBe('BUTTON')
  })

  it('event.target === event.currentTarget === el', () => {
    const { ctx, event } = makeClickContext()
    expect(event.target).toBe(ctx.el)
    expect(event.currentTarget).toBe(ctx.el)
  })

  it('default beArgs is {}', () => {
    expect(makeClickContext().ctx.beArgs).toEqual({})
  })

  it('default feEachItem is undefined', () => {
    expect(makeClickContext().ctx.feEachItem).toBeUndefined()
  })

  it('default doc is a fake (has title)', () => {
    expect(makeClickContext().ctx.doc.title).toBe('')
  })

  it('default win is a fake (has location)', () => {
    expect(makeClickContext().ctx.win.location.href).toBe('http://localhost/')
  })
})

describe('makeClickContext — overrides', () => {
  it('uses the provided el', () => {
    const el = { tagName: 'A' } as unknown as HTMLAnchorElement
    const { ctx, event } = makeClickContext<HTMLAnchorElement>({ el })
    expect(ctx.el).toBe(el)
    expect(event.target).toBe(el)
  })

  it('uses the provided beArgs', () => {
    const { ctx } = makeClickContext<Element, unknown, { way: 'up' }>({ beArgs: { way: 'up' } })
    expect(ctx.beArgs).toEqual({ way: 'up' })
  })

  it('uses the provided feEachItem', () => {
    const item = { id: 'a', sum: 5 }
    const { ctx } = makeClickContext<Element, typeof item>({ feEachItem: item })
    expect(ctx.feEachItem).toBe(item)
  })

  it('uses the provided doc', () => {
    const doc = { title: 'Custom', body: {} as HTMLElement, documentElement: {} as HTMLElement } as unknown as Document
    const { ctx } = makeClickContext({ doc })
    expect(ctx.doc).toBe(doc)
  })

  it('uses the provided win', () => {
    const win = { location: { href: 'https://example.com/' } } as unknown as Window
    const { ctx } = makeClickContext({ win })
    expect(ctx.win).toBe(win)
  })
})

describe('makeClickContext — direct listener call', () => {
  it('passes ctx to a listener; preventDefault spy fires', () => {
    const clicked = vi.fn()
    const listener = eventListener<{ el: HTMLButtonElement }>(({ event }) => {
      event.preventDefault()
      clicked()
    })

    const { ctx, preventDefault } = makeClickContext<HTMLButtonElement>()
    listener(ctx)

    expect(clicked).toHaveBeenCalledTimes(1)
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })

  it('stopPropagation spy fires when listener calls it', () => {
    const listener = eventListener<{ el: HTMLButtonElement }>(({ event }) => {
      event.stopPropagation()
    })
    const { ctx, stopPropagation } = makeClickContext<HTMLButtonElement>()
    listener(ctx)
    expect(stopPropagation).toHaveBeenCalledTimes(1)
  })

  it('passes beArgs through to a listener', () => {
    const received: string[] = []
    const listener = eventListener<{ beArgs: { way: string } }>(({ beArgs }) => {
      received.push(beArgs.way)
    })

    const { ctx } = makeClickContext<Element, unknown, { way: string }>({ beArgs: { way: 'up' } })
    listener(ctx)

    expect(received).toEqual(['up'])
  })
})

describe('makeClickContext — invokeListener integration', () => {
  it('passes event to invokeListener; preventDefault spy fires', () => {
    const clicked = vi.fn()
    const listener = eventListener<{ el: HTMLButtonElement }>(({ event }) => {
      event.preventDefault()
      clicked()
    })

    const { event, preventDefault } = makeClickContext<HTMLButtonElement>()
    invokeListener<HTMLButtonElement>(listener, { event })

    expect(clicked).toHaveBeenCalledTimes(1)
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })
})

describe('makeClickContext — jsdom-free', () => {
  let originalDoc: Document | undefined
  let originalWin: Window | undefined

  beforeEach(() => {
    originalDoc = globalThis.document
    originalWin = globalThis.window
  })

  afterEach(() => {
    vi.stubGlobal('document', originalDoc)
    vi.stubGlobal('window', originalWin)
  })

  it('works without a global document', () => {
    vi.stubGlobal('document', undefined)

    const { ctx, preventDefault } = makeClickContext<HTMLButtonElement>()
    expect(ctx.__isEventContext).toBe(true)
    ctx.event.preventDefault()
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })

  it('works without a global window', () => {
    vi.stubGlobal('window', undefined)

    const { ctx } = makeClickContext<HTMLButtonElement>()
    expect(ctx.__isEventContext).toBe(true)
  })
})

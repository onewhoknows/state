// @vitest-environment jsdom
// src/testing/makeSubmitContext.test.ts

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { makeSubmitContext } from './makeSubmitContext.ts'
import { eventListener } from '../fe/eventListener.ts'
import { invokeListener } from './invokeListener.ts'

describe('makeSubmitContext — return shape', () => {
  it('returns { ctx, event, preventDefault }', () => {
    const result = makeSubmitContext()
    expect(result).toHaveProperty('ctx')
    expect(result).toHaveProperty('event')
    expect(result).toHaveProperty('preventDefault')
  })

  it('ctx has __isEventContext: true', () => {
    expect(makeSubmitContext().ctx.__isEventContext).toBe(true)
  })

  it('event.type is "submit"', () => {
    expect(makeSubmitContext().event.type).toBe('submit')
  })

  it('preventDefault is wired to the event', () => {
    const { event, preventDefault } = makeSubmitContext()
    event.preventDefault()
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })
})

describe('makeSubmitContext — defaults', () => {
  it('default el is a fake form', () => {
    const { ctx } = makeSubmitContext()
    expect(ctx.el.tagName).toBe('FORM')
  })

  it('event.target === event.currentTarget === el', () => {
    const { ctx, event } = makeSubmitContext()
    expect(event.target).toBe(ctx.el)
    expect(event.currentTarget).toBe(ctx.el)
  })

  it('default beArgs is {}', () => {
    expect(makeSubmitContext().ctx.beArgs).toEqual({})
  })

  it('default feEachItem is undefined', () => {
    expect(makeSubmitContext().ctx.feEachItem).toBeUndefined()
  })

  it('default doc has title', () => {
    expect(makeSubmitContext().ctx.doc.title).toBe('')
  })

  it('default win has location', () => {
    expect(makeSubmitContext().ctx.win.location.href).toBe('http://localhost/')
  })
})

describe('makeSubmitContext — overrides', () => {
  it('uses the provided el', () => {
    const form = { tagName: 'FORM', id: 'my-form' } as unknown as HTMLFormElement
    const { ctx, event } = makeSubmitContext<HTMLFormElement>({ el: form })
    expect(ctx.el).toBe(form)
    expect(event.target).toBe(form)
  })

  it('uses the provided beArgs', () => {
    const { ctx } = makeSubmitContext<HTMLFormElement, unknown, { id: number }>({ beArgs: { id: 42 } })
    expect(ctx.beArgs).toEqual({ id: 42 })
  })

  it('uses the provided feEachItem', () => {
    const item = { id: 'a', sum: 5 }
    const { ctx } = makeSubmitContext<HTMLFormElement, typeof item>({ feEachItem: item })
    expect(ctx.feEachItem).toBe(item)
  })

  it('uses the provided doc', () => {
    const doc = { title: 'Custom', body: {} as HTMLElement, documentElement: {} as HTMLElement } as unknown as Document
    const { ctx } = makeSubmitContext({ doc })
    expect(ctx.doc).toBe(doc)
  })

  it('uses the provided win', () => {
    const win = { location: { href: 'https://example.com/' } } as unknown as Window
    const { ctx } = makeSubmitContext({ win })
    expect(ctx.win).toBe(win)
  })
})

describe('makeSubmitContext — direct listener call', () => {
  it('passes ctx; preventDefault spy fires', () => {
    const saved = vi.fn()
    const listener = eventListener<{ el: HTMLFormElement }>(({ event }) => {
      event.preventDefault()
      saved()
    })

    const { ctx, preventDefault } = makeSubmitContext<HTMLFormElement>()
    listener(ctx)

    expect(saved).toHaveBeenCalledTimes(1)
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })

  it('passes beArgs through to a listener', () => {
    const received: number[] = []
    const listener = eventListener<{ beArgs: { id: number } }>(({ beArgs }) => {
      received.push(beArgs.id)
    })

    const { ctx } = makeSubmitContext<HTMLFormElement, unknown, { id: number }>({ beArgs: { id: 1 } })
    listener(ctx)

    expect(received).toEqual([1])
  })
})

describe('makeSubmitContext — invokeListener integration', () => {
  it('passes event to invokeListener; preventDefault spy fires', () => {
    const saved = vi.fn()
    const listener = eventListener<{ el: HTMLFormElement }>(({ event }) => {
      event.preventDefault()
      saved()
    })

    const { event, preventDefault } = makeSubmitContext<HTMLFormElement>()
    invokeListener<HTMLFormElement>(listener, { event })

    expect(saved).toHaveBeenCalledTimes(1)
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })
})

describe('makeSubmitContext — jsdom-free', () => {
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

    const { ctx, preventDefault } = makeSubmitContext<HTMLFormElement>()
    expect(ctx.__isEventContext).toBe(true)
    ctx.event.preventDefault()
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })

  it('works without a global window', () => {
    vi.stubGlobal('window', undefined)

    const { ctx } = makeSubmitContext<HTMLFormElement>()
    expect(ctx.__isEventContext).toBe(true)
  })
})
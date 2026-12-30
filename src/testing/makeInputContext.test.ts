// @vitest-environment jsdom
// src/testing/makeInputContext.test.ts

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { makeInputContext } from './makeInputContext.ts'
import { eventListener } from '../fe/eventListener.ts'
import { invokeListener } from './invokeListener.ts'

describe('makeInputContext — return shape', () => {
  it('returns { ctx, event, input, preventDefault }', () => {
    const result = makeInputContext('5')
    expect(result).toHaveProperty('ctx')
    expect(result).toHaveProperty('event')
    expect(result).toHaveProperty('input')
    expect(result).toHaveProperty('preventDefault')
  })

  it('ctx has __isEventContext: true', () => {
    expect(makeInputContext('5').ctx.__isEventContext).toBe(true)
  })

  it('event.type is "input"', () => {
    expect(makeInputContext('5').event.type).toBe('input')
  })

  it('event.target === input', () => {
    const { event, input } = makeInputContext('5')
    expect(event.target).toBe(input)
    expect(event.currentTarget).toBe(input)
  })

  it('event.target.value === given value', () => {
    const { event } = makeInputContext('42')
    expect((event.target as HTMLInputElement).value).toBe('42')
  })

  it('preventDefault is wired to the event', () => {
    const { event, preventDefault } = makeInputContext('5')
    event.preventDefault()
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })
})

describe('makeInputContext — defaults', () => {
  it('default fake input has tagName INPUT', () => {
    const { input } = makeInputContext('5')
    expect(input.tagName).toBe('INPUT')
  })

  it('default beArgs is {}', () => {
    expect(makeInputContext('5').ctx.beArgs).toEqual({})
  })

  it('default feEachItem is undefined', () => {
    expect(makeInputContext('5').ctx.feEachItem).toBeUndefined()
  })

  it('default doc has title property', () => {
    expect(makeInputContext('5').ctx.doc.title).toBe('')
  })

  it('default win has location', () => {
    expect(makeInputContext('5').ctx.win.location.href).toBe('http://localhost/')
  })
})

describe('makeInputContext — overrides', () => {
  it('uses the provided el and sets its value', () => {
    const el = { tagName: 'INPUT', value: '' } as unknown as HTMLInputElement
    const { input, event } = makeInputContext<HTMLInputElement>('42', { el })
    expect(input).toBe(el)
    expect(el.value).toBe('42')
    expect(event.target).toBe(el)
  })

  it('overwrites value even when el is provided with a different value', () => {
    const el = { tagName: 'INPUT', value: 'old' } as unknown as HTMLInputElement
    const { input } = makeInputContext('new', { el })
    expect(input.value).toBe('new')
  })

  it('uses the provided beArgs', () => {
    const { ctx } = makeInputContext<HTMLInputElement, unknown, { prefix: string }>(
      '5',
      { beArgs: { prefix: 'N:' } },
    )
    expect(ctx.beArgs).toEqual({ prefix: 'N:' })
  })

  it('uses the provided feEachItem', () => {
    const item = { id: 'a' }
    const { ctx } = makeInputContext<HTMLInputElement, typeof item>('5', { feEachItem: item })
    expect(ctx.feEachItem).toBe(item)
  })

  it('uses the provided doc', () => {
    const doc = { title: 'Custom', body: {} as HTMLElement, documentElement: {} as HTMLElement } as unknown as Document
    const { ctx } = makeInputContext('5', { doc })
    expect(ctx.doc).toBe(doc)
  })

  it('uses the provided win', () => {
    const win = { location: { href: 'https://example.com/' } } as unknown as Window
    const { ctx } = makeInputContext('5', { win })
    expect(ctx.win).toBe(win)
  })
})

describe('makeInputContext — direct listener call', () => {
  it('passes ctx; event.target.value is readable', () => {
    const received: string[] = []
    const listener = eventListener<{ el: HTMLInputElement }>(({ event }) => {
      received.push(event.target.value)
    })

    const { ctx } = makeInputContext<HTMLInputElement>('42')
    listener(ctx)

    expect(received).toEqual(['42'])
  })

  it('passes beArgs through to a listener', () => {
    const received: string[] = []
    const listener = eventListener<{ beArgs: { prefix: string } }>(({ beArgs }) => {
      received.push(beArgs.prefix)
    })

    const { ctx } = makeInputContext<HTMLInputElement, unknown, { prefix: string }>(
      '5',
      { beArgs: { prefix: 'N:' } },
    )
    listener(ctx)

    expect(received).toEqual(['N:'])
  })
})

describe('makeInputContext — invokeListener integration', () => {
  it('passes event to invokeListener; target.value is readable', () => {
    const received: string[] = []
    const listener = eventListener<{ el: HTMLInputElement }>(({ event }) => {
      received.push(event.target.value)
    })

    const { event } = makeInputContext<HTMLInputElement>('7')
    invokeListener<HTMLInputElement>(listener, { event })

    expect(received).toEqual(['7'])
  })
})

describe('makeInputContext — jsdom-free', () => {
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

    const { ctx, input } = makeInputContext<HTMLInputElement>('42')
    expect(ctx.__isEventContext).toBe(true)
    expect(input.value).toBe('42')
  })

  it('works without a global window', () => {
    vi.stubGlobal('window', undefined)

    const { ctx } = makeInputContext<HTMLInputElement>('42')
    expect(ctx.__isEventContext).toBe(true)
  })
})

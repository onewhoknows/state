// @vitest-environment jsdom
// src/testing/makeEventContext.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { makeEventContext } from './makeEventContext.ts'
import { makeEvent } from './makeEvent.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('makeEventContext — defaults', () => {
  it('builds a complete EventContext with defaults', () => {
    const ctx = makeEventContext()

    expect(ctx.__isEventContext).toBe(true)
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
    expect(ctx.el).toBeInstanceOf(Element)
    expect(ctx.el.tagName).toBe('DIV')
    expect(ctx.event).toBeInstanceOf(Event)
    expect(ctx.event.type).toBe('click')
    expect(ctx.feEachItem).toBeUndefined()
    expect(ctx.beArgs).toEqual({})
  })

  it('creates a fresh div el on each call', () => {
    const ctx1 = makeEventContext()
    const ctx2 = makeEventContext()
    expect(ctx1.el).not.toBe(ctx2.el)
  })

  it('creates a fresh event on each call', () => {
    const ctx1 = makeEventContext()
    const ctx2 = makeEventContext()
    expect(ctx1.event).not.toBe(ctx2.event)
  })
})

describe('makeEventContext — overrides', () => {
  it('overrides el', () => {
    const el = document.createElement('button')
    const ctx = makeEventContext({ el })
    expect(ctx.el).toBe(el)
  })

  it('overrides event', () => {
    const custom = makeEvent('submit')
    const ctx = makeEventContext({ event: custom })
    expect(ctx.event).toBe(custom)
    expect(ctx.event.type).toBe('submit')
  })

  it('overrides beArgs', () => {
    const ctx = makeEventContext({ beArgs: { way: 'up' } })
    expect(ctx.beArgs).toEqual({ way: 'up' })
  })

  it('overrides feEachItem', () => {
    const item = { id: 'a', sum: 5 }
    const ctx = makeEventContext({ feEachItem: item })
    expect(ctx.feEachItem).toBe(item)
  })

  it('overrides all fields together', () => {
    const el = document.createElement('form')
    const event = makeEvent<HTMLFormElement>('submit')
    const feEachItem = { id: 'x' }
    const beArgs = { way: 'up' as const }

    const ctx = makeEventContext<HTMLFormElement, typeof feEachItem, typeof beArgs>({
      el,
      event,
      feEachItem,
      beArgs,
    })

    expect(ctx.el).toBe(el)
    expect(ctx.event).toBe(event)
    expect(ctx.feEachItem).toBe(feEachItem)
    expect(ctx.beArgs).toBe(beArgs)
  })
})

describe('makeEventContext — spying integration', () => {
  it('passes a spy-friendly event for listeners that call preventDefault', () => {
    const preventDefault = vi.fn()
    const event = makeEvent('submit', { preventDefault })

    const ctx = makeEventContext({ event })
    ctx.event.preventDefault()

    expect(preventDefault).toHaveBeenCalledTimes(1)
  })

  it('returns the same el identity a listener would see via ctx.el', () => {
    const el = document.createElement('button')
    const ctx = makeEventContext({ el })
    // Listener reads ctx.el — should be the exact element
    expect(ctx.el).toBe(el)
  })
})

describe('makeEventContext — generic inference', () => {
  it('infers E from el override', () => {
    const el = document.createElement('form')
    const ctx = makeEventContext<HTMLFormElement>({ el })
    // TypeScript-only: ctx.event is EventWith<HTMLFormElement>
    // Runtime confirmation:
    expect(ctx.el).toBe(el)
  })

  it('handles R as unknown by default', () => {
    const ctx = makeEventContext()
    // Runtime: feEachItem is undefined
    expect(ctx.feEachItem).toBeUndefined()
  })

  it('handles A as empty record by default', () => {
    const ctx = makeEventContext()
    expect(ctx.beArgs).toEqual({})
  })
})

describe('makeEventContext — DOM context population', () => {
  it('populates doc, win, html, body from the real DOM', () => {
    const ctx = makeEventContext()
    // All four fields must be non-null and match global DOM refs
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
  })

  it('works when document.body has children', () => {
    const child = document.createElement('div')
    document.body.appendChild(child)

    const ctx = makeEventContext()

    expect(ctx.body).toBe(document.body)
    expect(ctx.body.contains(child)).toBe(true)
  })
})

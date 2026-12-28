// @vitest-environment jsdom
// src/testing/makeMountContext.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { makeMountContext } from './makeMountContext.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('makeMountContext — defaults', () => {
  it('builds a complete MountContext with defaults', () => {
    const ctx = makeMountContext()

    expect(ctx.__isMountContext).toBe(true)
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
    expect(ctx.el).toBeInstanceOf(Element)
    expect(ctx.el.tagName).toBe('DIV')
    expect(ctx.feEachItem).toBeUndefined()
    expect(ctx.beArgs).toEqual({})
  })

  it('does not have an event field', () => {
    const ctx = makeMountContext()
    expect('event' in ctx).toBe(false)
  })

  it('creates a fresh div el on each call', () => {
    const ctx1 = makeMountContext()
    const ctx2 = makeMountContext()
    expect(ctx1.el).not.toBe(ctx2.el)
  })
})

describe('makeMountContext — overrides', () => {
  it('overrides el', () => {
    const el = document.createElement('section')
    const ctx = makeMountContext({ el })
    expect(ctx.el).toBe(el)
  })

  it('overrides beArgs', () => {
    const ctx = makeMountContext({ beArgs: { greeting: 'hello' } })
    expect(ctx.beArgs).toEqual({ greeting: 'hello' })
  })

  it('overrides feEachItem', () => {
    const item = { id: 'a', value: 1 }
    const ctx = makeMountContext({ feEachItem: item })
    expect(ctx.feEachItem).toBe(item)
  })

  it('overrides all fields together', () => {
    const el = document.createElement('div')
    const feEachItem = { id: 'y' }
    const beArgs = { greeting: 'hi' }

    const ctx = makeMountContext<HTMLElement, typeof feEachItem, typeof beArgs>({
      el,
      feEachItem,
      beArgs,
    })

    expect(ctx.el).toBe(el)
    expect(ctx.feEachItem).toBe(feEachItem)
    expect(ctx.beArgs).toBe(beArgs)
  })
})

describe('makeMountContext — DOM context population', () => {
  it('populates doc, win, html, body from the real DOM', () => {
    const ctx = makeMountContext()
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
  })

  it('works when document.body has children', () => {
    const child = document.createElement('div')
    document.body.appendChild(child)

    const ctx = makeMountContext()

    expect(ctx.body).toBe(document.body)
    expect(ctx.body.contains(child)).toBe(true)
  })
})

describe('makeMountContext — generic inference', () => {
  it('infers E from el override', () => {
    const el = document.createElement('form')
    const ctx = makeMountContext<HTMLFormElement>({ el })
    expect(ctx.el).toBe(el)
  })

  it('defaults R to unknown', () => {
    const ctx = makeMountContext()
    expect(ctx.feEachItem).toBeUndefined()
  })

  it('defaults A to empty record', () => {
    const ctx = makeMountContext()
    expect(ctx.beArgs).toEqual({})
  })
})

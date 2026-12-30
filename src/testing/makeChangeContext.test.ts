// @vitest-environment jsdom
// src/testing/makeChangeContext.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { makeChangeContext } from './makeChangeContext.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('makeChangeContext — defaults', () => {
  it('builds a complete ChangeContext with defaults', () => {
    const ctx = makeChangeContext()

    expect(ctx.__isChangeContext).toBe(true)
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
    const ctx = makeChangeContext()
    expect('event' in ctx).toBe(false)
  })

  it('creates a fresh div el on each call', () => {
    const ctx1 = makeChangeContext()
    const ctx2 = makeChangeContext()
    expect(ctx1.el).not.toBe(ctx2.el)
  })
})

describe('makeChangeContext — overrides', () => {
  it('overrides el', () => {
    const el = document.createElement('div')
    const ctx = makeChangeContext({ el })
    expect(ctx.el).toBe(el)
  })

  it('overrides beArgs', () => {
    const ctx = makeChangeContext({ beArgs: { prefix: 'Total:' } })
    expect(ctx.beArgs).toEqual({ prefix: 'Total:' })
  })

  it('overrides feEachItem', () => {
    const item = { id: 'a', sum: 5 }
    const ctx = makeChangeContext({ feEachItem: item })
    expect(ctx.feEachItem).toBe(item)
  })

  it('overrides all fields together', () => {
    const el = document.createElement('section')
    const feEachItem = { id: 'x' }
    const beArgs = { prefix: 'Total:' }

    const ctx = makeChangeContext<HTMLElement, typeof feEachItem, typeof beArgs>({
      el,
      feEachItem,
      beArgs,
    })

    expect(ctx.el).toBe(el)
    expect(ctx.feEachItem).toBe(feEachItem)
    expect(ctx.beArgs).toBe(beArgs)
  })
})

describe('makeChangeContext — DOM context population', () => {
  it('populates doc, win, html, body from the real DOM', () => {
    const ctx = makeChangeContext()
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
  })

  it('works when document.body has children', () => {
    const child = document.createElement('div')
    document.body.appendChild(child)

    const ctx = makeChangeContext()

    expect(ctx.body).toBe(document.body)
    expect(ctx.body.contains(child)).toBe(true)
  })
})

describe('makeChangeContext — generic inference', () => {
  it('infers E from el override', () => {
    const el = document.createElement('form')
    const ctx = makeChangeContext<HTMLFormElement>({ el })
    expect(ctx.el).toBe(el)
  })

  it('defaults R to unknown', () => {
    const ctx = makeChangeContext()
    expect(ctx.feEachItem).toBeUndefined()
  })

  it('defaults A to empty record', () => {
    const ctx = makeChangeContext()
    expect(ctx.beArgs).toEqual({})
  })
})

describe('makeChangeContext — doc/win overrides', () => {
  it('uses the provided doc instead of the jsdom document', () => {
    const fakeDoc = { title: 'Fake', documentElement: {} as HTMLElement, body: {} as HTMLElement } as unknown as Document
    const ctx = makeChangeContext({ doc: fakeDoc })
    expect(ctx.doc).toBe(fakeDoc)
    expect(ctx.html).toBe(fakeDoc.documentElement)
    expect(ctx.body).toBe(fakeDoc.body)
  })

  it('uses the provided win instead of the jsdom window', () => {
    const fakeWin = { location: { href: 'https://example.com/' } } as unknown as Window
    const ctx = makeChangeContext({ win: fakeWin })
    expect(ctx.win).toBe(fakeWin)
  })
})

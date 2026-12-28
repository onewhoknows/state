// @vitest-environment jsdom
// src/fe/makeDomContext.test.ts

import { describe, it, expect, afterEach, vi } from 'vitest'
import { makeDomContext } from './makeDomContext.ts'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('makeDomContext — browser environment', () => {
  it('returns doc, win, html, body from the real DOM', () => {
    const ctx = makeDomContext()
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
  })

  it('defaults el to document.documentElement when not provided', () => {
    const ctx = makeDomContext()
    expect(ctx.el).toBe(document.documentElement)
  })

  it('uses the provided el when passed', () => {
    const el = document.createElement('div')
    const ctx = makeDomContext(el)
    expect(ctx.el).toBe(el)
  })

  it('passes through any Element type (form)', () => {
    const form = document.createElement('form')
    const ctx = makeDomContext(form)
    expect(ctx.el).toBe(form)
  })

  it('passes through any Element type (button)', () => {
    const button = document.createElement('button')
    const ctx = makeDomContext(button)
    expect(ctx.el).toBe(button)
  })

  it('passes through any Element type (input)', () => {
    const input = document.createElement('input')
    const ctx = makeDomContext(input)
    expect(ctx.el).toBe(input)
  })

  it('returns a fresh context object on each call', () => {
    const ctx1 = makeDomContext()
    const ctx2 = makeDomContext()
    expect(ctx1).not.toBe(ctx2)
  })

  it('doc / win / html / body are the same references across calls', () => {
    const ctx1 = makeDomContext()
    const ctx2 = makeDomContext()
    expect(ctx1.doc).toBe(ctx2.doc)
    expect(ctx1.win).toBe(ctx2.win)
    expect(ctx1.html).toBe(ctx2.html)
    expect(ctx1.body).toBe(ctx2.body)
  })
})

describe('makeDomContext — body fallback', () => {
  it('falls back to documentElement when document.body is null', () => {
    const fakeHtml = { tag: 'html' } as unknown as HTMLElement
    const fakeDoc = {
      documentElement: fakeHtml,
      body: null,
    }
    vi.stubGlobal('document', fakeDoc)

    const ctx = makeDomContext()

    expect(ctx.body).toBe(fakeHtml)
  })

  it('falls back to documentElement when document.body is undefined', () => {
    const fakeHtml = { tag: 'html' } as unknown as HTMLElement
    const fakeDoc = {
      documentElement: fakeHtml,
      body: undefined,
    }
    vi.stubGlobal('document', fakeDoc)

    const ctx = makeDomContext()

    expect(ctx.body).toBe(fakeHtml)
  })

  it('uses document.body when it is present (no fallback)', () => {
    const fakeHtml = { tag: 'html' } as unknown as HTMLElement
    const fakeBody = { tag: 'body' } as unknown as HTMLElement
    const fakeDoc = {
      documentElement: fakeHtml,
      body: fakeBody,
    }
    vi.stubGlobal('document', fakeDoc)

    const ctx = makeDomContext()

    expect(ctx.body).toBe(fakeBody)
  })
})

describe('makeDomContext — SSR (no document)', () => {
  it('returns a null-filled context when document is undefined', () => {
    vi.stubGlobal('document', undefined)

    const ctx = makeDomContext()

    expect(ctx.doc).toBeNull()
    expect(ctx.win).toBeNull()
    expect(ctx.html).toBeNull()
    expect(ctx.body).toBeNull()
    expect(ctx.el).toBeNull()
  })

  it('does not throw when document is undefined', () => {
    vi.stubGlobal('document', undefined)

    expect(() => makeDomContext()).not.toThrow()
  })

  it('ignores the el argument in SSR (returns null)', () => {
    const fakeEl = {} as Element
    vi.stubGlobal('document', undefined)

    const ctx = makeDomContext(fakeEl)

    expect(ctx.el).toBeNull()
  })

  it('still returns a context object (not null/undefined)', () => {
    vi.stubGlobal('document', undefined)

    const ctx = makeDomContext()

    expect(ctx).not.toBeNull()
    expect(typeof ctx).toBe('object')
  })
})

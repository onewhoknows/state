// @vitest-environment jsdom
// src/testing/createChangeContext.test.ts

import { describe, it, expect, afterEach, vi } from 'vitest'
import { createChangeContext } from './createChangeContext.ts'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('createChangeContext', () => {
  it('provides doc, win, html, body, el', () => {
    const ctx = createChangeContext()
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
    expect(ctx.el).toBe(document.documentElement)
  })

  it('uses the provided element for el', () => {
    const el = document.createElement('div')
    const ctx = createChangeContext(el)
    expect(ctx.el).toBe(el)
  })

  it('defaults el to documentElement when no element is provided', () => {
    const ctx = createChangeContext()
    expect(ctx.el).toBe(document.documentElement)
  })

  it('falls back to documentElement for body when document.body is nullish', () => {
    Object.defineProperty(document, 'body', {
      configurable: true,
      get: () => null,
    })
    try {
      const ctx = createChangeContext()
      expect(ctx.body).toBe(document.documentElement)
    } finally {
      delete (document as any).body
    }
  })

  it('returns null-fielded context when document is undefined (SSR)', () => {
    vi.stubGlobal('document', undefined)
    const ctx = createChangeContext()
    expect(ctx.doc).toBeNull()
    expect(ctx.win).toBeNull()
    expect(ctx.html).toBeNull()
    expect(ctx.body).toBeNull()
    expect(ctx.el).toBeNull()
  })
})

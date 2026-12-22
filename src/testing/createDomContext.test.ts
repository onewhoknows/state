// @vitest-environment jsdom

// src/testing/createDomContext.test.ts

import { describe, it, expect } from 'vitest'
import { createDomContext } from './createDomContext.ts'

describe('createDomContext', () => {
  it('provides doc, win, html, body, el', () => {
    const ctx = createDomContext()
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
    expect(ctx.el).toBeInstanceOf(Element)
  })

  it('uses the provided element', () => {
    const el = document.createElement('span')
    const ctx = createDomContext(el)
    expect(ctx.el).toBe(el)
  })

  it('creates a div when no element is provided', () => {
    const ctx = createDomContext()
    expect(ctx.el.tagName).toBe('DIV')
  })
})

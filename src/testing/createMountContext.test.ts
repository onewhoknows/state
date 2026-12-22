// @vitest-environment jsdom

// src/testing/createMountContext.test.ts

import { describe, it, expect } from 'vitest'
import { createMountContext } from './createMountContext.ts'

describe('createMountContext', () => {
  it('provides doc, win, html, body, el', () => {
    const ctx = createMountContext()
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body)
    expect(ctx.el).toBeInstanceOf(Element)
  })

  it('uses the provided element', () => {
    const el = document.createElement('span')
    const ctx = createMountContext(el)
    expect(ctx.el).toBe(el)
  })

  it('creates a div when no element is provided', () => {
    const ctx = createMountContext()
    expect(ctx.el.tagName).toBe('DIV')
  })
})

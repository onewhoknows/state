// @vitest-environment jsdom

// src/fe/mountListener.test.ts

import { describe, it, expect, vi } from 'vitest'
import { mountListener } from './mountListener.ts'
import type { DomContext } from './types.ts'

describe('mountListener', () => {
  it('returns a callable with __kind "action"', () => {
    const a = mountListener(() => { })
    expect(a.__kind).toBe('action')
    expect(typeof a).toBe('function')
  })

  it('calls the underlying function with a DomContext and extra args', () => {
    const fn = vi.fn()
    const a = mountListener(fn)
    const ctx: DomContext = {
      doc: document,
      win: window,
      html: document.documentElement,
      body: document.body,
      el: document.createElement('div'),
    }
    a(ctx, 'extra1', 42)
    expect(fn).toHaveBeenCalledWith(ctx, 'extra1', 42)
  })

  it('preserves async return values', async () => {
    const a = mountListener(async () => {
      await Promise.resolve()
      return 1
    })
    const ctx: DomContext = {
      doc: document, win: window, html: document.documentElement,
      body: document.body, el: document.createElement('div'),
    }
    await expect(a(ctx)).resolves.toBe(1)
  })
})

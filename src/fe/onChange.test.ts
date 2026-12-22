// @vitest-environment jsdom

// src/fe/onChange.test.ts

import { describe, it, expect, vi } from 'vitest'
import { onChange, type ChangeContext } from './onChange.ts'
import { signal } from './signal.ts'
import { computed } from './computed.ts'

describe('onChange — basic', () => {
  it('calls fn on registration with oldValue undefined', () => {
    const s = signal(0)
    const fn = vi.fn()
    onChange(s, fn)

    expect(fn).toHaveBeenCalledTimes(1)
    const ctx = fn.mock.calls[0]![0] as ChangeContext<number>
    expect(ctx.oldValue).toBeUndefined()
    expect(ctx.newValue).toBe(0)
  })

  it('calls fn on signal change with old and new values', () => {
    const s = signal(0)
    const fn = vi.fn()
    onChange(s, fn)
    fn.mockClear()

    s.set(1)
    expect(fn).toHaveBeenCalledTimes(1)
    const ctx = fn.mock.calls[0]![0] as ChangeContext<number>
    expect(ctx.oldValue).toBe(0)
    expect(ctx.newValue).toBe(1)
  })

  it('tracks multiple sequential changes', () => {
    const s = signal(0)
    const calls: Array<{ oldValue: number | undefined; newValue: number }> = []
    onChange(s, ({ oldValue, newValue }) => { calls.push({ oldValue, newValue }) })

    s.set(1)
    s.set(2)
    s.set(3)

    expect(calls).toEqual([
      { oldValue: undefined, newValue: 0 },
      { oldValue: 0, newValue: 1 },
      { oldValue: 1, newValue: 2 },
      { oldValue: 2, newValue: 3 },
    ])
  })

  it('returns an unsubscribe function', () => {
    const s = signal(0)
    const fn = vi.fn()
    const unsub = onChange(s, fn)
    fn.mockClear()

    unsub()
    s.set(1)
    expect(fn).not.toHaveBeenCalled()
  })
})

describe('onChange — DomContext', () => {
  it('provides doc, win, html, body, el', () => {
    const s = signal(0)
    const fn = vi.fn()
    onChange(s, fn)

    const ctx = fn.mock.calls[0]![0]
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.html).toBe(document.documentElement)
    expect(ctx.body).toBe(document.body ?? document.documentElement)
    expect(ctx.el).toBe(document.documentElement)
  })
})

describe('onChange — computed support', () => {
  it('works with a computed source', () => {
    const num = signal(1)
    const doubled = computed(() => num.get() * 2)
    const fn = vi.fn()
    onChange(doubled, fn)

    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn.mock.calls[0]![0].newValue).toBe(2)
    fn.mockClear()

    num.set(5)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn.mock.calls[0]![0].oldValue).toBe(2)
    expect(fn.mock.calls[0]![0].newValue).toBe(10)
  })

  it('does not fire when the computed value is unchanged', () => {
    const num = signal(1)
    const isPos = computed(() => num.get() > 0)
    const fn = vi.fn()
    onChange(isPos, fn)
    fn.mockClear()

    num.set(2)  // still true — computed unchanged → no notify
    expect(fn).not.toHaveBeenCalled()
  })

  it('falls back to documentElement when document.body is nullish', () => {
    // Temporarily shadow the body getter with a null value
    const originalBody = Object.getOwnPropertyDescriptor(Document.prototype, 'body')

    Object.defineProperty(document, 'body', {
      configurable: true,
      get: () => null,
    })

    try {
      const s = signal(0)
      const fn = vi.fn()
      onChange(s, fn)

      const ctx = fn.mock.calls[0]![0]
      expect(ctx.body).toBe(document.documentElement)
    } finally {
      // Restore the original getter
      if (originalBody) {
        delete (document as any).body
        Object.defineProperty(Document.prototype, 'body', originalBody)
      }
    }
  })
})

describe('onChange — SSR guard', () => {
  it('returns a no-op unsubscribe when document is undefined', () => {
    vi.stubGlobal('document', undefined)
    try {
      const s = signal(0)
      const fn = vi.fn()
      const unsub = onChange(s, fn)

      expect(typeof unsub).toBe('function')
      expect(() => unsub()).not.toThrow()
      expect(fn).not.toHaveBeenCalled()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

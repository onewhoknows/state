// src/fe/eventListener.test.ts

import { describe, it, expect, vi } from 'vitest'
import { eventListener } from './eventListener.ts'

describe('eventListener', () => {
  it('returns a callable with __kind "action"', () => {
    const a = eventListener(() => { })
    expect(a.__kind).toBe('action')
    expect(typeof a).toBe('function')
  })

  it('calls the underlying function with the provided args', () => {
    const fn = vi.fn()
    const a = eventListener(fn)
    a()
    expect(fn).toHaveBeenCalledTimes(1)

    const fn2 = vi.fn<(x: number, y: string) => void>()
    const a2 = eventListener(fn2)
    a2(42, 'hi')
    expect(fn2).toHaveBeenCalledWith(42, 'hi')
  })

  it('preserves async return values', async () => {
    const a = eventListener(async (x: number) => {
      await Promise.resolve()
      return x
    })
    await expect(a(5)).resolves.toBe(5)
  })

  it('the same function can be wrapped and referenced multiple times', () => {
    const fn = vi.fn()
    const a = eventListener(fn)
    expect(a).toBe(a)
    expect(a.__kind).toBe('action')
  })
})

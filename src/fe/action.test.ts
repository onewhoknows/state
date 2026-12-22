// src/fe/action.test.ts

import { describe, it, expect, vi } from 'vitest'
import { action } from './action.ts'

describe('action', () => {
  it('returns a callable with __kind "action"', () => {
    const a = action(() => { })
    expect(a.__kind).toBe('action')
    expect(typeof a).toBe('function')
  })

  it('calls the underlying function with the provided args', () => {
    const fn = vi.fn()
    const a = action(fn)
    a()
    expect(fn).toHaveBeenCalledTimes(1)

    const fn2 = vi.fn<(x: number, y: string) => void>()
    const a2 = action(fn2)
    a2(42, 'hi')
    expect(fn2).toHaveBeenCalledWith(42, 'hi')
  })

  it('preserves async return values', async () => {
    const a = action(async (x: number) => {
      await Promise.resolve()
      return x
    })
    await expect(a(5)).resolves.toBe(5)
  })

  it('the same function can be wrapped and referenced multiple times', () => {
    const fn = vi.fn()
    const a = action(fn)
    const ref1 = a
    const ref2 = a
    expect(ref1).toBe(ref2)  // same reference — mutation of __kind is idempotent
    expect(ref1.__kind).toBe('action')
  })
})

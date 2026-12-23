import { describe, it, expect, vi } from 'vitest'
import { assign } from './assign.ts'
import { signal } from '../signal.ts'

describe('assign', () => {
  it('updates partial properties on the object', () => {
    const obj = signal({ a: 1, b: 2, c: 3 })
    assign(obj, { b: 20 })
    expect(obj.get()).toEqual({ a: 1, b: 20, c: 3 })
  })

  it('can update multiple properties at once', () => {
    const obj = signal({ a: 1, b: 2, c: 3 })
    assign(obj, { a: 10, c: 30 })
    expect(obj.get()).toEqual({ a: 10, b: 2, c: 30 })
  })

  it('is a no-op if all properties are already the same value', () => {
    const obj = signal({ a: 1, b: 2 })
    const fn = vi.fn()
    obj.subscribe(fn)
    fn.mockClear()

    assign(obj, { a: 1, b: 2 })
    expect(obj.get()).toEqual({ a: 1, b: 2 })
    expect(fn).not.toHaveBeenCalled()
  })

  it('notifies subscribers when a property changes', () => {
    const obj = signal({ a: 1 })
    const fn = vi.fn()
    obj.subscribe(fn)
    fn.mockClear()

    assign(obj, { a: 2 })
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('handles undefined values in partial', () => {
    const obj = signal<{ a: string | undefined }>({ a: 'hello' })
    assign(obj, { a: undefined })
    expect(obj.get()).toEqual({ a: undefined })
  })

  it('handles empty partial (no-op)', () => {
    const obj = signal({ a: 1 })
    const fn = vi.fn()
    obj.subscribe(fn)
    fn.mockClear()

    assign(obj, {})
    expect(obj.get()).toEqual({ a: 1 })
    expect(fn).not.toHaveBeenCalled()
  })
})

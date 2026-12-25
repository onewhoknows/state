// src/fe/helpers/unshift.test.ts

import { describe, it, expect, vi } from 'vitest'
import { unshift } from './unshift.ts'
import { signal } from '../signal.ts'

describe('unshift', () => {
  it('prepends an item to the list', () => {
    const list = signal([1, 2, 3])
    unshift(list, 0)
    expect(list.get()).toEqual([0, 1, 2, 3])
  })

  it('notifies subscribers', () => {
    const list = signal([1, 2])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    unshift(list, 0)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('works with empty list', () => {
    const list = signal<number[]>([])
    unshift(list, 1)
    expect(list.get()).toEqual([1])
  })

  it('preserves function-valued items (no compute-form footgun)', () => {
    const fn = () => 42
    const list = signal<(() => number)[]>([])
    unshift(list, fn)
    expect(list.get()[0]).toBe(fn)
  })

  it('does not mutate the original array', () => {
    const original = [1, 2]
    const list = signal(original)
    unshift(list, 0)
    expect(original).toEqual([1, 2])
    expect(list.get()).toEqual([0, 1, 2])
  })
})

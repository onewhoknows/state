// src/fe/helpers/push.test.ts

import { describe, it, expect, vi } from 'vitest'
import { push } from './push.ts'
import { signal } from '../signal.ts'

describe('push', () => {
  it('appends an item to the list', () => {
    const list = signal([1, 2, 3])
    push(list, 4)
    expect(list.get()).toEqual([1, 2, 3, 4])
  })

  it('notifies subscribers', () => {
    const list = signal([1, 2])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    push(list, 3)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('works with empty list', () => {
    const list = signal<number[]>([])
    push(list, 1)
    expect(list.get()).toEqual([1])
  })

  it('preserves function-valued items (no compute-form footgun)', () => {
    const fn = () => 42
    const list = signal<(() => number)[]>([])
    push(list, fn)
    expect(list.get()[0]).toBe(fn)
  })

  it('does not mutate the original array', () => {
    const original = [1, 2]
    const list = signal(original)
    push(list, 3)
    expect(original).toEqual([1, 2])
    expect(list.get()).toEqual([1, 2, 3])
  })
})

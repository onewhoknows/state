import { describe, it, expect, vi } from 'vitest'
import { push } from './push.ts'
import { signal } from '../signal.ts'

describe('push', () => {
  it('appends an item to the list', () => {
    const list = signal([1, 2, 3])
    push(list, 4)
    expect(list.get()).toEqual([1, 2, 3, 4])
  })

  it('appends a computed item when given a function', () => {
    const list = signal([1, 2, 3])
    push(list, () => 4)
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

  it('evaluates the compute function at push time', () => {
    const list = signal<string[]>([])
    let n = 0
    push(list, () => `item-${++n}`)
    push(list, () => `item-${++n}`)
    expect(list.get()).toEqual(['item-1', 'item-2'])
  })
})

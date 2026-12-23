import { describe, it, expect, vi } from 'vitest'
import { removeAt } from './removeAt.ts'
import { signal } from '../signal.ts'

describe('removeAt', () => {
  it('removes the item at the given index', () => {
    const list = signal([1, 2, 3, 4])
    removeAt(list, 1)
    expect(list.get()).toEqual([1, 3, 4])
  })

  it('removes the first item', () => {
    const list = signal([1, 2, 3])
    removeAt(list, 0)
    expect(list.get()).toEqual([2, 3])
  })

  it('removes the last item', () => {
    const list = signal([1, 2, 3])
    removeAt(list, 2)
    expect(list.get()).toEqual([1, 2])
  })

  it('is a no-op for negative index', () => {
    const list = signal([1, 2, 3])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    removeAt(list, -1)
    expect(list.get()).toEqual([1, 2, 3])
    expect(fn).not.toHaveBeenCalled()
  })

  it('is a no-op for out-of-bounds index', () => {
    const list = signal([1, 2, 3])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    removeAt(list, 10)
    expect(list.get()).toEqual([1, 2, 3])
    expect(fn).not.toHaveBeenCalled()
  })

  it('is a no-op for empty list', () => {
    const list = signal<number[]>([])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    removeAt(list, 0)
    expect(list.get()).toEqual([])
    expect(fn).not.toHaveBeenCalled()
  })

  it('notifies subscribers on successful removal', () => {
    const list = signal([1, 2, 3])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    removeAt(list, 1)
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

import { describe, it, expect, vi } from 'vitest'
import { updateAt } from './updateAt.ts'
import { signal } from '../signal.ts'

describe('updateAt', () => {
  it('updates item at given index', () => {
    const list = signal([1, 2, 3])
    updateAt(list, 1, () => 20)
    expect(list.get()).toEqual([1, 20, 3])
  })

  it('passes current item to compute function', () => {
    const list = signal([{ count: 1 }])
    updateAt(list, 0, (current) => ({ count: current.count + 1 }))
    expect(list.get()).toEqual([{ count: 2 }])
  })

  it('is a no-op for negative index', () => {
    const list = signal([1, 2, 3])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    updateAt(list, -1, () => 100)
    expect(list.get()).toEqual([1, 2, 3])
    expect(fn).not.toHaveBeenCalled()
  })

  it('is a no-op for out-of-bounds index', () => {
    const list = signal([1, 2, 3])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    updateAt(list, 10, () => 100)
    expect(list.get()).toEqual([1, 2, 3])
    expect(fn).not.toHaveBeenCalled()
  })

  it('is a no-op if the compute returns the same value (Object.is)', () => {
    const list = signal([1, 2, 3])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    updateAt(list, 1, (current) => current)
    expect(list.get()).toEqual([1, 2, 3])
    expect(fn).not.toHaveBeenCalled()
  })

  it('works with empty list', () => {
    const list = signal<number[]>([])
    updateAt(list, 0, () => 100)
    expect(list.get()).toEqual([])
  })

  it('notifies subscribers on change', () => {
    const list = signal([1, 2, 3])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    updateAt(list, 1, () => 20)
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

import { describe, it, expect, vi } from 'vitest'
import { removeWhere } from './removeWhere.ts'
import { signal } from '../signal.ts'

describe('removeWhere', () => {
  it('removes items where the predicate returns true', () => {
    const list = signal([{ id: 1 }, { id: 2 }, { id: 3 }])
    removeWhere(list, (item) => item.id === 2)
    expect(list.get()).toEqual([{ id: 1 }, { id: 3 }])
  })

  it('removes multiple items', () => {
    const list = signal([1, 2, 3, 4, 5])
    removeWhere(list, (item) => item % 2 === 0)
    expect(list.get()).toEqual([1, 3, 5])
  })

  it('is a no-op if no items match (no notification)', () => {
    const list = signal([1, 2, 3])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    removeWhere(list, (item) => item === 99)
    expect(list.get()).toEqual([1, 2, 3])
    expect(fn).not.toHaveBeenCalled()
  })

  it('removes all items if all match', () => {
    const list = signal([1, 2, 3])
    removeWhere(list, () => true)
    expect(list.get()).toEqual([])
  })

  it('is a no-op on empty list', () => {
    const list = signal<number[]>([])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    removeWhere(list, () => true)
    expect(list.get()).toEqual([])
    expect(fn).not.toHaveBeenCalled()
  })

  it('notifies subscribers when items are removed', () => {
    const list = signal([1, 2, 3])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    removeWhere(list, (item) => item === 2)
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

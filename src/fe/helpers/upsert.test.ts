import { describe, it, expect, vi } from 'vitest'
import { upsert } from './upsert.ts'
import { signal } from '../signal.ts'

describe('upsert', () => {
  it('appends when item with key is not found', () => {
    const list = signal([{ id: 'a', value: 1 }])
    upsert(list, (item) => item.id, { id: 'b', value: 2 })
    expect(list.get()).toEqual([
      { id: 'a', value: 1 },
      { id: 'b', value: 2 },
    ])
  })

  it('replaces in place when item with key exists', () => {
    const list = signal([
      { id: 'a', value: 1 },
      { id: 'b', value: 2 },
      { id: 'c', value: 3 },
    ])
    upsert(list, (item) => item.id, { id: 'b', value: 20 })
    expect(list.get()).toEqual([
      { id: 'a', value: 1 },
      { id: 'b', value: 20 },
      { id: 'c', value: 3 },
    ])
  })

  it('is a no-op if item with same key AND same reference', () => {
    const item = { id: 'a', value: 1 }
    const list = signal([item])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    upsert(list, (item) => item.id, item)
    expect(list.get()).toEqual([item])
    expect(fn).not.toHaveBeenCalled()
  })

  it('works with empty list', () => {
    const list = signal<{ id: string; value: number }[]>([])
    upsert(list, (item) => item.id, { id: 'a', value: 1 })
    expect(list.get()).toEqual([{ id: 'a', value: 1 }])
  })

  it('preserves order on replace', () => {
    const list = signal([
      { id: 'a', value: 1 },
      { id: 'b', value: 2 },
      { id: 'c', value: 3 },
    ])
    upsert(list, (item) => item.id, { id: 'a', value: 100 })
    expect(list.get().map((i) => i.id)).toEqual(['a', 'b', 'c'])
  })

  it('notifies subscribers when an item is added', () => {
    const list = signal([{ id: 'a', value: 1 }])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    upsert(list, (item) => item.id, { id: 'b', value: 2 })
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

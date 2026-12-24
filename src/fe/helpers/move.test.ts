// src/fe/helpers/move.test.ts

import { describe, it, expect, vi } from 'vitest'
import { move } from './move.ts'
import { signal } from '../signal.ts'

// ─── direction: up ──────────────────────────────────────────────────

describe('move — direction up', () => {
  it('swaps the item with its previous sibling', () => {
    const list = signal([1, 2, 3])
    move(list, (n) => n === 2, { direction: 'up' })
    expect(list.get()).toEqual([2, 1, 3])
  })

  it('moves the last item up one position', () => {
    const list = signal([1, 2, 3])
    move(list, (n) => n === 3, { direction: 'up' })
    expect(list.get()).toEqual([1, 3, 2])
  })

  it('is a no-op when the item is at index 0', () => {
    const list = signal([1, 2, 3])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    move(list, (n) => n === 1, { direction: 'up' })
    expect(list.get()).toEqual([1, 2, 3])
    expect(fn).not.toHaveBeenCalled()
  })

  it('notifies subscribers when the item moves', () => {
    const list = signal([1, 2, 3])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    move(list, (n) => n === 2, { direction: 'up' })
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

// ─── direction: down ────────────────────────────────────────────────

describe('move — direction down', () => {
  it('swaps the item with its next sibling', () => {
    const list = signal([1, 2, 3])
    move(list, (n) => n === 2, { direction: 'down' })
    expect(list.get()).toEqual([1, 3, 2])
  })

  it('moves the first item down one position', () => {
    const list = signal([1, 2, 3])
    move(list, (n) => n === 1, { direction: 'down' })
    expect(list.get()).toEqual([2, 1, 3])
  })

  it('is a no-op when the item is at the last index', () => {
    const list = signal([1, 2, 3])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    move(list, (n) => n === 3, { direction: 'down' })
    expect(list.get()).toEqual([1, 2, 3])
    expect(fn).not.toHaveBeenCalled()
  })

  it('notifies subscribers when the item moves', () => {
    const list = signal([1, 2, 3])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    move(list, (n) => n === 2, { direction: 'down' })
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

// ─── to: absolute index ─────────────────────────────────────────────

describe('move — to absolute index', () => {
  it('moves the item to the front (to: 0)', () => {
    const list = signal(['a', 'b', 'c', 'd'])
    move(list, (x) => x === 'd', { to: 0 })
    expect(list.get()).toEqual(['d', 'a', 'b', 'c'])
  })

  it('moves the item to the back with to: -1', () => {
    const list = signal(['a', 'b', 'c', 'd'])
    move(list, (x) => x === 'a', { to: -1 })
    expect(list.get()).toEqual(['b', 'c', 'd', 'a'])
  })

  it('moves the item to a middle position', () => {
    const list = signal(['a', 'b', 'c', 'd', 'e'])
    move(list, (x) => x === 'b', { to: 3 })
    expect(list.get()).toEqual(['a', 'c', 'd', 'b', 'e'])
  })

  it('shifts other items appropriately when moving down', () => {
    const list = signal(['a', 'b', 'c', 'd', 'e'])
    move(list, (x) => x === 'd', { to: 1 })
    expect(list.get()).toEqual(['a', 'd', 'b', 'c', 'e'])
  })

  it('is a no-op when the item is already at the target', () => {
    const list = signal(['a', 'b', 'c'])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    move(list, (x) => x === 'b', { to: 1 })
    expect(list.get()).toEqual(['a', 'b', 'c'])
    expect(fn).not.toHaveBeenCalled()
  })

  it('is a no-op when to is out of bounds (positive)', () => {
    const list = signal(['a', 'b', 'c'])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    move(list, (x) => x === 'a', { to: 10 })
    expect(list.get()).toEqual(['a', 'b', 'c'])
    expect(fn).not.toHaveBeenCalled()
  })

  it('is a no-op when to is out of bounds (negative after adjustment)', () => {
    const list = signal(['a', 'b', 'c'])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    move(list, (x) => x === 'a', { to: -10 })
    expect(list.get()).toEqual(['a', 'b', 'c'])
    expect(fn).not.toHaveBeenCalled()
  })

  it('works with to: -1 on single-item list (no-op — same index)', () => {
    const list = signal(['a'])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    move(list, (x) => x === 'a', { to: -1 })
    expect(list.get()).toEqual(['a'])
    expect(fn).not.toHaveBeenCalled()
  })
})

// ─── empty / not found ──────────────────────────────────────────────

describe('move — no match / empty', () => {
  it('is a no-op when the item is not found', () => {
    const list = signal(['a', 'b', 'c'])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    move(list, (x) => x === 'missing', { direction: 'up' })
    expect(list.get()).toEqual(['a', 'b', 'c'])
    expect(fn).not.toHaveBeenCalled()
  })

  it('is a no-op on an empty list', () => {
    const list = signal<string[]>([])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    move(list, (x) => x === 'a', { direction: 'up' })
    expect(list.get()).toEqual([])
    expect(fn).not.toHaveBeenCalled()
  })

  it('is a no-op on a single-item list (up)', () => {
    const list = signal(['only'])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    move(list, (x) => x === 'only', { direction: 'up' })
    expect(list.get()).toEqual(['only'])
    expect(fn).not.toHaveBeenCalled()
  })

  it('is a no-op on a single-item list (down)', () => {
    const list = signal(['only'])
    const fn = vi.fn()
    list.subscribe(fn)
    fn.mockClear()

    move(list, (x) => x === 'only', { direction: 'down' })
    expect(list.get()).toEqual(['only'])
    expect(fn).not.toHaveBeenCalled()
  })
})

// ─── predicate forms ────────────────────────────────────────────────

describe('move — predicate forms', () => {
  it('works with object items matched by field', () => {
    const list = signal([
      { id: 'a', n: 1 },
      { id: 'b', n: 2 },
      { id: 'c', n: 3 },
    ])
    move(list, (item) => item.id === 'c', { direction: 'up' })
    expect(list.get().map((i) => i.id)).toEqual(['a', 'c', 'b'])
  })

  it('works with index-based predicate', () => {
    const list = signal(['a', 'b', 'c', 'd'])
    move(list, (_, i) => i === 3, { to: 0 })
    expect(list.get()).toEqual(['d', 'a', 'b', 'c'])
  })

  it('swaps only the first match when multiple items match', () => {
    const list = signal([1, 2, 1, 3])
    move(list, (n) => n === 1, { direction: 'down' })
    // First 1 is at index 0 → swap with index 1 (2)
    expect(list.get()).toEqual([2, 1, 1, 3])
  })

  it('does not mutate the original array', () => {
    const original = ['a', 'b', 'c']
    const list = signal(original)
    move(list, (x) => x === 'a', { direction: 'down' })
    expect(original).toEqual(['a', 'b', 'c'])
    expect(list.get()).toEqual(['b', 'a', 'c'])
  })
})

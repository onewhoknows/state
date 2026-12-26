// @vitest-environment jsdom

// src/fe/arr/arr.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { arr } from './arr.ts'
import { getSubscribers } from '../subscribers/getSubscribers.ts'
import { getDeltaSubscribers } from '../subscribers/getDeltaSubscribers.ts'

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe('arr — construction', () => {
  it('returns an ArraySignal with __kind array', () => {
    expect(arr<number>([]).__kind).toBe('array')
  })

  it('copies the initial array (not the same reference)', () => {
    const initial = [1, 2, 3]
    const a = arr(initial)
    a.push(4)
    expect(initial).toEqual([1, 2, 3])
    expect(a.get()).toEqual([1, 2, 3, 4])
  })

  it('attaches subscribers sets', () => {
    const a = arr<number>([])
    expect(getSubscribers(a)).toBeDefined()
    expect(getDeltaSubscribers(a)).toBeDefined()
  })
})

describe('arr — persistence', () => {
  it('reads stored value on construction when present', () => {
    localStorage.setItem('test-arr', JSON.stringify([10, 20]))
    const a = arr<number>([], { localStorage: 'test-arr' })
    expect(a.get()).toEqual([10, 20])
  })

  it('uses initial value when storage is empty', () => {
    const a = arr<number>([1, 2], { localStorage: 'test-arr' })
    expect(a.get()).toEqual([1, 2])
  })

  it('uses initial value when stored value is not an array', () => {
    localStorage.setItem('test-arr', JSON.stringify({ notAnArray: true }))
    const a = arr<number>([1, 2], { localStorage: 'test-arr' })
    expect(a.get()).toEqual([1, 2])
  })

  it('writes to localStorage on mutation', () => {
    const a = arr<number>([], { localStorage: 'test-arr' })
    a.push(1, 2)
    expect(JSON.parse(localStorage.getItem('test-arr')!)).toEqual([1, 2])
  })
})

describe('arr — methods wired through orchestrator', () => {
  it('all methods work', () => {
    const a = arr<number>([])
    a.push(1)
    expect(a.get()).toEqual([1])
    expect(a.length()).toBe(1)
    expect(a.at(0)).toBe(1)
    expect(a.find((x) => x === 1)).toBe(1)
    expect(a.findIndex((x) => x === 1)).toBe(0)
    a.updateAt(0, (c) => c + 10)
    expect(a.get()).toEqual([11])
    a.pop()
    expect(a.get()).toEqual([])
    expect(a.untrack()).toBe(a.get())
  })
})

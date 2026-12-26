// src/runtime/transferSignals/transferArray.test.ts

import { arr } from '../../fe/arr/arr.ts'
import { transferArray } from './transferArray.ts'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { signalsByKey } from '../../fe/persist/signalsByKey.ts'

beforeEach(() => {
  signalsByKey.clear()
})

describe('transferArray', () => {
  it('copies array contents from old to new', () => {
    const oldArr = arr([1, 2, 3])
    const newArr = arr<number>([])

    transferArray(oldArr, newArr)

    expect(newArr.get()).toEqual([1, 2, 3])
  })

  it('transfers whole-list subscribers', () => {
    const oldArr = arr([0])
    const newArr = arr<number>([])
    const sub = vi.fn()
    oldArr.subscribe(sub)
    sub.mockClear()

    transferArray(oldArr, newArr)
    newArr.push(99)

    expect(sub).toHaveBeenCalled()
  })

  it('transfers delta subscribers', () => {
    const oldArr = arr([0])
    const newArr = arr<number>([])
    const sub = vi.fn()
    oldArr.subscribeDelta(sub)

    transferArray(oldArr, newArr)
    newArr.push(99)

    expect(sub).toHaveBeenCalledWith({ kind: 'add', index: 1, item: 99 })
  })

  it('removes old array from persist map', () => {
    const oldArr = arr([], { localStorage: 'arr-key' })
    const newArr = arr([], { localStorage: 'arr-key' })

    expect(signalsByKey.get('arr-key')).toHaveLength(2)

    transferArray(oldArr, newArr)

    expect(signalsByKey.get('arr-key')).toHaveLength(1)
    expect(signalsByKey.get('arr-key')![0]!.signal).toBe(newArr)
  })

  it('handles array with no subscribers', () => {
    const oldArr = arr([1, 2])
    const newArr = arr<number>([])
    expect(() => transferArray(oldArr, newArr)).not.toThrow()
    expect(newArr.get()).toEqual([1, 2])
  })
})

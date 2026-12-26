// src/runtime/transferSignals/transferObj.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { obj } from '../../fe/obj/obj.ts'
import { transferObj } from './transferObj.ts'
import { signalsByKey } from '../../fe/persist/signalsByKey.ts'

beforeEach(() => {
  signalsByKey.clear()
})

describe('transferObj', () => {
  it('copies the value from old to new object', () => {
    const oldObj = obj({ a: 1, b: 2 })
    const newObj = obj({ a: 0, b: 0 })

    transferObj(oldObj, newObj)

    expect(newObj.get()).toEqual({ a: 1, b: 2 })
  })

  it('transfers object subscribers from old to new', () => {
    const oldObj = obj({ a: 1 })
    const newObj = obj({ a: 0 })
    const calls: Array<{ a: number }> = []
    oldObj.subscribe((v) => calls.push({ ...v }))

    transferObj(oldObj, newObj)
    calls.length = 0  // discard the immediate fire on subscribe during transfer
    newObj.setProp('a', 99)

    expect(calls).toEqual([{ a: 99 }])
  })

  it('transfers delta subscribers from old to new', () => {
    const oldObj = obj({ a: 1 })
    const newObj = obj({ a: 0 })
    const deltas: Array<{ kind: string; key?: string; value?: number }> = []
    oldObj.subscribeDelta((d) => deltas.push(d))

    transferObj(oldObj, newObj)
    newObj.setProp('a', 99)

    expect(deltas).toEqual([{ kind: 'prop', key: 'a', value: 99 }])
  })

  it('removes old object from persist map', () => {
    const oldObj = obj({ a: 1 }, { localStorage: 'test-key' })
    const newObj = obj({ a: 0 }, { localStorage: 'test-key' })

    expect(signalsByKey.get('test-key')).toHaveLength(2)

    transferObj(oldObj, newObj)

    expect(signalsByKey.get('test-key')).toHaveLength(1)
    expect(signalsByKey.get('test-key')![0]!.signal).toBe(newObj)
  })

  it('handles object with no subscribers', () => {
    const oldObj = obj({ a: 1 })
    const newObj = obj({ a: 0 })
    expect(() => transferObj(oldObj, newObj)).not.toThrow()
    expect(newObj.get()).toEqual({ a: 1 })
  })
})

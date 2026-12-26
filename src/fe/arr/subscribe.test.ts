// src/fe/arr/subscribe.test.ts

import { describe, it, expect, vi } from 'vitest'
import { subscribe } from './subscribe.ts'
import type { ArrState } from '../../types.ts'

function makeState<T>(items: T[] = []): ArrState<T> {
  return { items, listSubscribers: new Set(), deltaSubscribers: new Set(), persistWrite: () => { }, emit: () => { }, signalRef: { current: undefined } }
}

describe('subscribe', () => {
  it('fires immediately with current items', () => {
    const state = makeState([1, 2])
    const fn = vi.fn()
    subscribe(state)(fn)
    expect(fn).toHaveBeenCalledWith([1, 2])
  })

  it('adds fn to listSubscribers', () => {
    const state = makeState([1])
    const fn = vi.fn()
    subscribe(state)(fn)
    expect(state.listSubscribers.has(fn)).toBe(true)
  })

  it('returns unsubscribe that removes fn', () => {
    const state = makeState([1])
    const fn = vi.fn()
    const unsub = subscribe(state)(fn)
    unsub()
    expect(state.listSubscribers.has(fn)).toBe(false)
  })
})

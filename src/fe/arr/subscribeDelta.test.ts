// src/fe/arr/subscribeDelta.test.ts

import { describe, it, expect, vi } from 'vitest'
import { subscribeDelta } from './subscribeDelta.ts'
import type { ArrState } from '../../types.ts'

function makeState<T>(items: T[] = []): ArrState<T> {
  return { items, listSubscribers: new Set(), deltaSubscribers: new Set(), persistWrite: () => { }, emit: () => { }, signalRef: { current: undefined } }
}

describe('subscribeDelta', () => {
  it('does NOT fire immediately', () => {
    const state = makeState([1])
    const fn = vi.fn()
    subscribeDelta(state)(fn)
    expect(fn).not.toHaveBeenCalled()
  })

  it('adds fn to deltaSubscribers', () => {
    const state = makeState([1])
    const fn = vi.fn()
    subscribeDelta(state)(fn)
    expect(state.deltaSubscribers.has(fn)).toBe(true)
  })

  it('returns unsubscribe that removes fn', () => {
    const state = makeState([1])
    const fn = vi.fn()
    const unsub = subscribeDelta(state)(fn)
    unsub()
    expect(state.deltaSubscribers.has(fn)).toBe(false)
  })
})

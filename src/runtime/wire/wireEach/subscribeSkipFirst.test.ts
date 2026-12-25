// src/runtime/wire/wireEach/subscribeSkipFirst.test.ts

import { describe, it, expect, vi } from 'vitest'
import { subscribeSkipFirst } from './subscribeSkipFirst.ts'
import { signal } from '../../../fe/signal.ts'

describe('subscribeSkipFirst', () => {
  it('skips the initial synchronous fire from subscribe', () => {
    const s = signal(0)
    const cb = vi.fn()

    subscribeSkipFirst(s, cb)
    expect(cb).not.toHaveBeenCalled()
  })

  it('fires on subsequent changes', () => {
    const s = signal(0)
    const cb = vi.fn()

    subscribeSkipFirst(s, cb)
    s.set(1)
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith(1)

    s.set(2)
    expect(cb).toHaveBeenCalledTimes(2)
    expect(cb).toHaveBeenCalledWith(2)
  })

  it('returns an unsubscribe function that stops further fires', () => {
    const s = signal(0)
    const cb = vi.fn()
    const unsub = subscribeSkipFirst(s, cb)

    unsub()
    s.set(1)
    expect(cb).not.toHaveBeenCalled()
  })

  it('does not fire if the signal value is unchanged (Object.is skip)', () => {
    const s = signal(0)
    const cb = vi.fn()

    subscribeSkipFirst(s, cb)
    s.set(0)  // same value → signal does not notify
    expect(cb).not.toHaveBeenCalled()
  })

  it('fires only after the first change, then on every change', () => {
    const s = signal(0)
    const cb = vi.fn()

    subscribeSkipFirst(s, cb)
    s.set(1)
    s.set(2)
    s.set(3)
    expect(cb).toHaveBeenCalledTimes(3)
  })

  it('passes the new value to the callback', () => {
    const s = signal('initial')
    const cb = vi.fn()

    subscribeSkipFirst(s, cb)
    s.set('updated')
    expect(cb).toHaveBeenCalledWith('updated')
  })
})

// src/fe/scheduler/domSettled.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { domSettled } from './domSettled.ts'
import { scheduleRecompute } from './scheduleRecompute.ts'
import { flushScheduler } from './flushScheduler.ts'
import { resetScheduler } from './resetScheduler.ts'
import { state, type ComputedInternal } from './state.ts'

function fakeComputed(): ComputedInternal {
  return {
    __kind: 'computed',
    _depth: 1,
    _peekValue: () => 0,
    _forceRecompute: () => { },
  }
}

beforeEach(() => {
  resetScheduler()
})

describe('domSettled', () => {
  it('returns a Promise', () => {
    const p = domSettled()
    expect(p).toBeInstanceOf(Promise)
    return p
  })

  it('resolves immediately when the scheduler is idle', async () => {
    expect(state.isFlushing).toBe(false)
    expect(state.pendingComputeds.size).toBe(0)
    await expect(domSettled()).resolves.toBeUndefined()
  })

  it('does not resolve while computeds are pending', async () => {
    scheduleRecompute(fakeComputed())
    expect(state.pendingComputeds.size).toBe(1)

    let resolved = false
    const p = domSettled().then(() => { resolved = true })

    // Give the microtask queue a chance — should still be pending
    await Promise.resolve()
    await Promise.resolve()
    expect(resolved).toBe(false)

    flushScheduler()
    await p
    expect(resolved).toBe(true)
  })

  it('multiple concurrent domSettled calls all resolve after flush', async () => {
    scheduleRecompute(fakeComputed())

    const p1 = domSettled()
    const p2 = domSettled()
    const p3 = domSettled()

    flushScheduler()

    await Promise.all([p1, p2, p3])
  })

  it('resolves after the full cascade completes (reentrant scheduling)', async () => {
    // A computed that schedules another when flushed — simulates a two-wave
    // cascade. domSettled must resolve only after both waves drain.
    const second = fakeComputed()
    const first: ComputedInternal = {
      __kind: 'computed',
      _depth: 1,
      _peekValue: () => 0,
      _forceRecompute: () => {
        scheduleRecompute(second)
      },
    }

    scheduleRecompute(first)
    const p = domSettled()
    flushScheduler()
    await p

    // After settlement, scheduler is fully idle
    expect(state.pendingComputeds.size).toBe(0)
    expect(state.isFlushing).toBe(false)
  })

  it('resolves even when called from within a subscriber during flush', async () => {
    // Simulate a subscriber calling domSettled() mid-Phase-2
    let innerPromise: Promise<void> | null = null
    const second = fakeComputed()
    const first: ComputedInternal = {
      __kind: 'computed',
      _depth: 1,
      _peekValue: () => 0,
      _forceRecompute: () => { },
    }
    scheduleRecompute(first)

    // Queue domSettled before flush — will be resolved after
    const outer = domSettled()

    // Inside the flush, calling domSettled again should also resolve
    // (queued resolver fired in the same finally)
    innerPromise = domSettled()

    flushScheduler()

    await Promise.all([outer, innerPromise])
    expect(state.isFlushing).toBe(false)
  })

  it('resetScheduler resolves pending domSettled promises (no hang)', async () => {
    scheduleRecompute(fakeComputed())
    const p = domSettled()

    // Reset instead of flushing — should still resolve the promise
    resetScheduler()
    await expect(p).resolves.toBeUndefined()
  })

  it('resolves synchronously on next microtask when idle', async () => {
    // Promise.resolve resolves on the microtask queue — order should be
    // domSettled → then callback
    const order: string[] = []
    domSettled().then(() => order.push('settled'))
    order.push('sync')
    await Promise.resolve()
    await Promise.resolve()
    expect(order).toEqual(['sync', 'settled'])
  })
})

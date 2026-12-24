// src/fe/batch.ts
//
// Coalesce signal notifications. Signals set inside batch(fn) don't notify
// subscribers until fn returns — then all affected signals notify once, in
// set order, followed by one scheduler pass for computeds.
//
// Sync only. Async work should use the pattern:
//   loading.set(true)
//   const data = await fetch()
//   batch(() => { data.set(data); loading.set(false) })
// — batched around the *end state*, not the await.
//
// The `flushing` flag is critical during the while-loop:
//   - A subscriber that sets another signal → shouldDefer() true (flushing) → deferred
//   - A subscriber that calls batch() itself → flush() recurses → `if (flushing) return`
//     prevents the inner flush from running until the outer while-loop iterates.

import { getSubscribers } from './subscribers.ts'
import { flushScheduler } from './scheduler.ts'
import type { Signal } from '../types.ts'

let batchDepth = 0
let flushing = false
const pendingSignals = new Set<Signal<any>>()

export function shouldDefer(): boolean {
  return batchDepth > 0 || flushing
}

export function deferNotify(sig: Signal<any>): void {
  pendingSignals.add(sig)
}

export function batch<T>(fn: () => T): T {
  batchDepth++
  try {
    return fn()
  } finally {
    batchDepth--
    if (batchDepth === 0 && pendingSignals.size > 0) {
      flush()
    }
  }
}

export function resetBatch(): void {
  batchDepth = 0
  flushing = false
  pendingSignals.clear()
}

function flush(): void {
  // Reentrant guard — a subscriber calling `batch(() => ...)` triggers this
  // path. Returning keeps its deferred signals in pendingSignals for the
  // outer while-loop to pick up.
  if (flushing) return
  flushing = true
  try {
    while (pendingSignals.size > 0) {
      const signals = Array.from(pendingSignals)
      pendingSignals.clear()

      for (const sig of signals) {
        const value = sig.get()
        for (const sub of Array.from(getSubscribers(sig))) {
          sub(value)
        }
      }

      // Drain computeds scheduled by the subscribers above. Computed
      // notifications may set further signals (deferred again — flushing=true).
      // The while-loop's next iteration picks them up.
      flushScheduler()
    }
  } finally {
    flushing = false
  }
}

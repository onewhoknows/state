// src/fe/batch.ts
//
// Defer subscriber notifications during a batch. All signals set inside
// `batch(fn)` fire their subscribers once at the end, in set order. Signals
// set during the flush (from inside a subscriber) are deferred again and
// flushed in a follow-up iteration of the same flush loop.

import type { Signal } from './types.ts'
import { getSubscribers } from './subscribers.ts'
import { flushScheduler } from './scheduler.ts'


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

function flush(): void {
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
      // After each signal batch, drain scheduled computeds.
      // Computed notifications may set new signals (deferred again since
      // flushing=true) — picked up by the next while-loop iteration.
      flushScheduler()
    }
  } finally {
    flushing = false
  }
}

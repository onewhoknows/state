// src/fe/batch.ts
//
// Coalesce signal notifications. Signals set inside batch(fn) don't notify
// subscribers until fn returns — then all affected signals notify once,
// in set order, followed by one scheduler pass for computeds.
//
// Flush uses Set-swap instead of Array.from — same snapshot semantics
// (deferred signals during flush go to the next batch) without per-iteration
// array allocation. For a 1000-signal batch that's 1000 allocations saved.
//
// `batchDepth` and `flushing` are exported as live bindings so signal.ts
// can inline the deferral check (`batchDepth > 0 || flushing`) without a
// function call per set(). `shouldDefer()` was removed — signal.ts was its
// only consumer.

import type { Signal } from '../types.ts'
import { flushScheduler } from './scheduler/flushScheduler.ts'
import { getSubscribers } from './subscribers/getSubscribers.ts'

export let batchDepth = 0
export let flushing = false
let pendingSignals = new Set<Signal<any>>()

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
  if (flushing) return
  flushing = true
  try {
    while (pendingSignals.size > 0) {
      // Swap the Set — currentBatch is a snapshot we can iterate safely
      // (no mutations to it), while new deferNotify calls go to the fresh
      // pendingSignals (picked up in the next while iteration). Same
      // snapshot semantics as Array.from, without the array allocation.
      const currentBatch = pendingSignals
      pendingSignals = new Set()
      for (const sig of currentBatch) {
        const value = sig.get()
        for (const sub of Array.from(getSubscribers(sig))) {
          sub(value)
        }
      }
      flushScheduler()
    }
  } finally {
    flushing = false
  }
}

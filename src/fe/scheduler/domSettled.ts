// src/fe/scheduler/domSettled.ts
//
// Public async barrier — resolves once the scheduler is idle (no pending
// computeds, not mid-flush). Use after any mutation that may have scheduled
// reactive work, when you need to hand control back to an imperative library
// that reads the DOM (chart libs, canvas, third-party widgets).
//
// Semantics:
//   - Scheduler already idle → resolves on next microtask (Promise.resolve)
//   - Scheduler has pending work or is mid-flush → queues a resolver, resolves
//     after flushScheduler completes its full outer loop (all reentrant
//     cycles drained)
//   - Multiple concurrent callers all resolve after the same flush
//
// DOM updates are synchronous within subscriber callbacks — by the time
// flushScheduler returns, wireText / wireSetAttribute / wireEach handlers
// have all applied their writes to the DOM. So "scheduler idle" ===
// "DOM settled" for anything driven by signals.

import { state } from './state.ts'

export function domSettled(): Promise<void> {
  if (state.pendingComputeds.size === 0 && !state.isFlushing) {
    return Promise.resolve()
  }
  return new Promise<void>((resolve) => {
    state.settledResolvers.push(resolve)
  })
}

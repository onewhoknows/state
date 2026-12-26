// src/fe/scheduler.ts
//
// Topological propagation scheduler for computeds. Solves the diamond problem:
// when a signal fans out to multiple computeds that reconverge downstream,
// the downstream computed recomputes ONCE with all deps updated — not twice
// with intermediate stale values.
//
// Mechanism:
//   - Computed's dep callbacks call `scheduleRecompute(c)` instead of
//     recomputing + notifying inline.
//   - `scheduleRecompute` adds `c` to a pending set.
//   - `flushScheduler` drains the set in depth-sorted batches. Each batch:
//       1. Sort pending by _depth (ascending)
//       2. Recompute each (no notify)
//       3. Notify subscribers of those whose value actually changed
//   - Notifications may schedule more computeds (downstream) — those land
//     in pendingComputeds and are picked up by the next while-loop iteration.
//
// Depth: computed._depth = 1 + max(dep depths). Signals conceptually have
// depth 0. Every computed has depth ≥ 1.

import type { Source } from '../types.ts'
import { getSubscribers } from './subscribers/getSubscribers.ts'

export type ComputedInternal = {
  __kind: 'computed'
  _depth: number
  _peekValue(): any
  _forceRecompute(): void
}

const pendingComputeds = new Set<ComputedInternal>()
let isFlushing = false

export function scheduleRecompute(c: ComputedInternal): void {
  pendingComputeds.add(c)
}

/**
 * True when there's at least one scheduled computed waiting to run.
 *
 * Signal.set() checks this before calling flushScheduler() — skips the
 * try/finally + isFlushing round-trip in the common case (signal with no
 * computed consumers, or computed already flushed).
 */
export function hasPendingComputeds(): boolean {
  return pendingComputeds.size > 0
}

export function flushScheduler(): void {
  if (isFlushing) return
  isFlushing = true
  try {
    while (pendingComputeds.size > 0) {
      const batch = Array.from(pendingComputeds)
      pendingComputeds.clear()

      batch.sort((a, b) => a._depth - b._depth)

      const oldValues = new Map<ComputedInternal, any>()
      for (const comp of batch) {
        oldValues.set(comp, comp._peekValue())
        comp._forceRecompute()
      }

      for (const comp of batch) {
        const oldVal = oldValues.get(comp)
        const newVal = comp._peekValue()
        if (!Object.is(oldVal, newVal)) {
          const subs = Array.from(getSubscribers(comp as unknown as Source))
          for (const sub of subs) {
            sub(newVal)
          }
        }
      }
    }
  } finally {
    isFlushing = false
  }
}

export function resetScheduler(): void {
  pendingComputeds.clear()
  isFlushing = false
}

// src/fe/scheduler/flushScheduler.ts
//
// Topological propagation scheduler for computeds. Solves the diamond
// problem: when a signal fans out to multiple computeds that reconverge
// downstream, the downstream computed recomputes ONCE with all deps
// updated — not twice with intermediate stale values.
//
// Structure:
//   Outer while — re-entrancy safety. A Phase-2 user subscriber may call
//                 signal.set(), scheduling fresh computeds. The outer loop
//                 runs another full Phase-1 + Phase-2 cycle for them.
//
//   Phase 1 (inner while) — cascade recomputes through the graph, firing
//                 ONLY dep callbacks (identified by `__isDepCallback`).
//                 User subscribers are deliberately deferred so they cannot
//                 observe a partially-settled graph.
//
//   Phase 2 — notify user subscribers, depth-ascending (bucket-sorted).
//             Every reachable computed has its final value by now.
//
// Depth: computed._depth = 1 + max(dep depths). Signals conceptually have
// depth 0. Every computed has depth ≥ 1.

import type { Source } from '../../types.ts'
import { getSubscribers } from '../subscribers/getSubscribers.ts'
import type { Sub } from '../subscribers/subscribersMap.ts'
import type { ComputedInternal } from './state.ts'
import { state } from './state.ts'

/**
 * True when `sub` is a computed's internal dependency callback — the closure
 * registered by `computed.ts` when it reads another source. Those callbacks
 * are tagged `__isDepCallback = true` at creation time.
 *
 * Dep callbacks drive Phase-1 cascades; user subscribers are Phase-2
 * notification targets. Distinguishing the two is what guarantees "all
 * recomputes complete before any notification fires."
 */
function isDepCallback(sub: Sub): boolean {
  return (sub as { __isDepCallback?: boolean }).__isDepCallback === true
}

/** Bucket an iterable of computeds by `_depth`. O(n + maxDepth) traversal. */
function bucketByDepth(items: Iterable<ComputedInternal>): (ComputedInternal[] | undefined)[] {
  const buckets: (ComputedInternal[] | undefined)[] = []
  for (const comp of items) {
    const d = comp._depth
    let bucket = buckets[d]
    if (bucket === undefined) {
      bucket = []
      buckets[d] = bucket
    }
    bucket.push(comp)
  }
  return buckets
}

export function flushScheduler(): void {
  if (state.isFlushing) return
  state.isFlushing = true
  try {
    // Outer loop — reentrancy safety. Each iteration runs one full
    // Phase-1 (cascade) + Phase-2 (notify) cycle. If Phase 2 schedules new
    // work (user subscriber called signal.set), the loop picks it up.
    while (state.pendingComputeds.size > 0) {
      const changed = new Map<ComputedInternal, unknown>()
      const recomputed = new Set<ComputedInternal>()

      // ─── Phase 1: recompute wave, cascading via dep callbacks only ───
      while (state.pendingComputeds.size > 0) {
        const buckets = bucketByDepth(state.pendingComputeds)
        state.pendingComputeds.clear()

        // Recompute every not-yet-recomputed computed, depth-ascending.
        // `recomputed` guarantees at-most-once recompute per outer iteration
        // even if an upstream change re-schedules this computed mid-wave.
        for (let depth = 0; depth < buckets.length; depth++) {
          const batch = buckets[depth]
          if (batch === undefined) continue
          for (const comp of batch) {
            if (recomputed.has(comp)) continue
            recomputed.add(comp)
            const oldVal = comp._peekValue()
            comp._forceRecompute()
            const newVal = comp._peekValue()
            if (!Object.is(oldVal, newVal)) {
              changed.set(comp, oldVal)
            }
          }
        }

        // Fire dep callbacks of changed computeds → cascade to downstream.
        // User subscribers are skipped — Phase 2 handles them.
        for (let depth = 0; depth < buckets.length; depth++) {
          const batch = buckets[depth]
          if (batch === undefined) continue
          for (const comp of batch) {
            if (!changed.has(comp)) continue
            const newVal = comp._peekValue()
            const subs = Array.from(getSubscribers(comp as unknown as Source))
            for (const sub of subs) {
              if (isDepCallback(sub)) sub(newVal)
            }
          }
        }
      }

      // ─── Phase 2: notify user subscribers, depth-ascending ───────────
      //
      // Bucket-sort (O(n + maxDepth)) — consistent with Phase 1 and
      // preserves insertion order within the same depth.
      const changedBuckets = bucketByDepth(changed.keys())
      for (let depth = 0; depth < changedBuckets.length; depth++) {
        const batch = changedBuckets[depth]
        if (batch === undefined) continue
        for (const comp of batch) {
          const newVal = comp._peekValue()
          const subs = Array.from(getSubscribers(comp as unknown as Source))
          for (const sub of subs) {
            if (!isDepCallback(sub)) sub(newVal)
          }
        }
      }
    }
  } finally {
    state.isFlushing = false
    // Resolve any pending domSettled promises — the scheduler is now idle
    // (pendingComputeds drained by the outer while loop, isFlushing false).
    if (state.settledResolvers.length > 0) {
      const resolvers = state.settledResolvers
      state.settledResolvers = []
      for (const r of resolvers) r()
    }
  }
}

// src/fe/scheduler/hasPendingComputeds.ts

import { state } from './state.ts'

/**
 * True when there's at least one scheduled computed waiting to run.
 *
 * Signal.set() checks this before calling flushScheduler() — skips the
 * try/finally + isFlushing round-trip in the common case (signal with no
 * computed consumers, or computed already flushed).
 */
export function hasPendingComputeds(): boolean {
  return state.pendingComputeds.size > 0
}

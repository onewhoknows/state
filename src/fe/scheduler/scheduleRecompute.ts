// src/fe/scheduler/scheduleRecompute.ts

import type { ComputedInternal } from './state.ts'
import { state } from './state.ts'

/**
 * Queue a computed for recompute on the next flush. Idempotent — adding the
 * same computed twice yields one entry (Set semantics).
 */
export function scheduleRecompute(c: ComputedInternal): void {
  state.pendingComputeds.add(c)
}

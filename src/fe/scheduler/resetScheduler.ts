// src/fe/scheduler/resetScheduler.ts

import { state } from './state.ts'

/** Clear all scheduler state. Primarily for tests. */
export function resetScheduler(): void {
  state.pendingComputeds.clear()
  state.isFlushing = false
}

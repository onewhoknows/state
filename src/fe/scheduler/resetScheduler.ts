// src/fe/scheduler/resetScheduler.ts

import { state } from './state.ts'

/**
 * Clear all scheduler state. Primarily for tests.
 * Also resolves any pending domSettled promises so they don't hang.
 */
export function resetScheduler(): void {
  state.pendingComputeds.clear()
  state.isFlushing = false
  if (state.settledResolvers.length > 0) {
    const resolvers = state.settledResolvers
    state.settledResolvers = []
    for (const r of resolvers) r()
  }
}

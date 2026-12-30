// src/runtime/runOnPageLoad/stateIsInSync.ts

import { getEachState } from '../eachState.ts'

/**
 * True when the each-wrapper's internal record state matches the DOM —
 * every record's elements are still descendants of the wrapper. Returns
 * true when there's no state (nothing to check).
 *
 * Distinguishes hot-reload removals (state retained, DOM gone → false)
 * from app-driven removals (both cleared → true).
 */
export function stateIsInSync(wrapper: Element): boolean {
  const state = getEachState(wrapper)
  if (!state) return true

  for (const record of state.records.values()) {
    for (const el of record.elements) {
      if (!wrapper.contains(el)) return false
    }
  }
  return true
}

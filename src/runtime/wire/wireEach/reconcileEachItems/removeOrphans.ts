// src/runtime/wire/wireEach/reconcileEachItems/removeOrphans.ts

import { getEachState, type EachState } from '../../../eachState.ts'

export function removeOrphans(
  state: EachState,
  newKeys: Set<string>,
): void {
  // Fast-exit: every record belongs to newKeys — nothing is orphaned.
  // scanAndUpdate creates stubs for new keys, so if there are no stale
  // records, records.size === newKeys.size.
  if (newKeys.size === state.records.size) return

  // Collect first — mutating a Map during iteration is UB in the spec.
  const toDelete: string[] = []
  for (const keyValue of state.records.keys()) {
    if (!newKeys.has(keyValue)) toDelete.push(keyValue)
  }

  for (const keyValue of toDelete) {
    const record = state.records.get(keyValue)!
    for (const el of record.elements) {
      if (el.childElementCount > 0) {
        for (const nested of Array.from(el.querySelectorAll('[data-state-each]'))) {
          const nestedState = getEachState(nested)
          if (nestedState?.cleanup) nestedState.cleanup()
        }
      }
      el.remove()
    }
    state.records.delete(keyValue)
  }
}

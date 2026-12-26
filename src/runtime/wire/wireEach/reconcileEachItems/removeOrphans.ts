// src/runtime/wire/wireEach/reconcileEachItems/removeOrphans.ts

import { getEachState, type EachState } from '../../../eachState.ts'

export function removeOrphans(
  state: EachState,
  newKeys: Set<string>,
  matched: number,
): void {
  if (matched >= state.feEachItems.size) return

  for (const [keyValue, elements] of state.feEachItems) {
    if (newKeys.has(keyValue)) continue

    for (const el of elements) {
      if (el.childElementCount > 0) {
        for (const nested of Array.from(el.querySelectorAll('[data-state-each]'))) {
          const nestedState = getEachState(nested)
          if (nestedState?.cleanup) nestedState.cleanup()
        }
      }
      el.remove()
    }

    state.feEachItems.delete(keyValue)
    state.bindings.delete(keyValue)
    state.lastItems.delete(keyValue)
    state.itemsByKey?.delete(keyValue)
  }
}

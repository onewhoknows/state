// src/runtime/wire/wireEach/primeEachStateFromList.ts

import type { EachState } from '../../eachState.ts'

export function primeEachStateFromList(
  state: EachState,
  initialList: Array<Record<string, unknown>>,
): void {
  for (let i = 0; i < initialList.length; i++) {
    const item = initialList[i]!
    const keyValue = String(item[state.keyField])
    const record = state.records.get(keyValue)
    // Hydration-mismatch edge: DOM child without a matching list item.
    // Not primed here — reconcileEachItems (or its addNew/removeOrphans
    // leaves) will settle the mismatch on the initial diff.
    if (!record) continue
    record.item = item
    record.index = i
  }
}

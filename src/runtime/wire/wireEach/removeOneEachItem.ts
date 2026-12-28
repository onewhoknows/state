// src/runtime/wire/wireEach/removeOneEachItem.ts
//
// Remove at index. Cleans up nested each states, removes elements, splices
// childrenOrder, deletes the record. handleArrayDelta shifts remaining
// records' indices down for entries > delta.index.

import { getEachState, type EachState } from '../../eachState.ts'

export function removeOneEachItem(
  state: EachState,
  index: number,
  keyValue: string,
): void {
  const order = state.childrenOrder
  if (!order) return

  const record = state.records.get(keyValue)
  if (!record) return

  for (const el of record.elements) {
    if (el.childElementCount > 0) {
      for (const nested of Array.from(el.querySelectorAll('[data-state-each]'))) {
        const nestedState = getEachState(nested)
        if (nestedState?.cleanup) nestedState.cleanup()
      }
    }
    el.remove()
  }

  order.splice(index, 1)
  state.records.delete(keyValue)
}

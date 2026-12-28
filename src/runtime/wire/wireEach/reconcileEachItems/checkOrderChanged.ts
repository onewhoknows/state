// src/runtime/wire/wireEach/reconcileEachItems/checkOrderChanged.ts

import type { EachState } from '../../../eachState.ts'

export function checkOrderChanged(
  state: EachState,
  newList: Array<Record<string, unknown>>,
): boolean {
  // Array/delta path: childrenOrder is the authoritative order.
  // Signal path: childrenOrder is undefined — fall back to records insertion
  // order (matches old `children.keys()` semantics).
  const currentOrder = state.childrenOrder ?? Array.from(state.records.keys())

  if (currentOrder.length !== newList.length) return true

  for (let i = 0; i < newList.length; i++) {
    if (currentOrder[i] !== String(newList[i][state.keyField])) return true
  }
  return false
}

// src/runtime/wire/wireEach/reconcileEachItems/checkOrderChanged.ts
import type { EachState } from '../../../eachState.ts'

export function checkOrderChanged(
  state: EachState,
  newList: Array<Record<string, unknown>>,
): boolean {
  // Array/delta path: feEachItemOrder is the authoritative order.
  // Signal path: feEachItemOrder is undefined, so fall back to DOM order.
  const currentOrder = state.feEachItemOrder ?? Array.from(state.feEachItems.keys())

  if (currentOrder.length !== newList.length) return true

  for (let i = 0; i < newList.length; i++) {
    if (currentOrder[i] !== String(newList[i][state.keyField])) return true
  }
  return false
}

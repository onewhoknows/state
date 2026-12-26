// src/runtime/wire/wireEach/removeOneEachItem.ts

import { getEachState, type EachState } from '../../eachState.ts'

export function removeOneEachItem(
  state: EachState,
  index: number,
  keyValue: string,
): void {
  const order = state.feEachItemOrder
  if (!order) return

  const elements = state.feEachItems.get(keyValue)
  if (!elements) return

  for (const el of elements) {
    if (el.childElementCount > 0) {
      for (const nested of Array.from(el.querySelectorAll('[data-state-each]'))) {
        const nestedState = getEachState(nested)
        if (nestedState?.cleanup) nestedState.cleanup()
      }
    }
    el.remove()
  }

  order.splice(index, 1)
  state.feEachItems.delete(keyValue)
  state.bindings.delete(keyValue)
  state.lastItems.delete(keyValue)
  state.itemsByKey?.delete(keyValue)
}

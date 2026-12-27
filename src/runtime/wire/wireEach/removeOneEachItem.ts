// src/runtime/wire/wireEach/removeOneEachItem.ts
//
// O(1) remove at index. Cleans up nested each states, removes elements,
// splices childrenOrder, deletes from all maps.
//
// indexByKey maintenance:
//   - pop from end (index === size after delete): O(1) — just the delete
//   - mid/start remove: O(n) — shift every entry at > index down by 1

import { getEachState, type EachState } from '../../eachState.ts'

export function removeOneEachItem(
  state: EachState,
  index: number,
  keyValue: string,
): void {
  const order = state.childrenOrder
  if (!order) return

  const elements = state.children.get(keyValue)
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
  state.children.delete(keyValue)
  state.bindings.delete(keyValue)
  state.lastItems.delete(keyValue)
  state.itemsByKey?.delete(keyValue)

  // Maintain indexByKey: delete the removed key first, then shift any
  // remaining entries with value > index down by 1. Pop from end is O(1)
  // — `index < indexByKey.size` is false after the delete, so no iteration.
  const indexByKey = state.indexByKey
  if (indexByKey) {
    indexByKey.delete(keyValue)
    if (index < indexByKey.size) {
      for (const [k, v] of indexByKey) {
        if (v > index) indexByKey.set(k, v - 1)
      }
    }
  }
}

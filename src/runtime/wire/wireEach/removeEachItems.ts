// src/runtime/wire/wireEach/removeEachItems.ts

import { getEachState, type EachState } from '../../eachState.ts'

export function removeEachItems(
  state: EachState,
  newList: Array<Record<string, unknown>>,
): void {
  const newKeys = new Set(newList.map((item) => String(item[state.keyField])))

  for (const [keyValue, elements] of Array.from(state.feEachItems.entries())) {
    if (!newKeys.has(keyValue)) {
      for (const el of elements) {
        for (const nested of Array.from(el.querySelectorAll('[data-state-each]'))) {
          const nestedState = getEachState(nested)
          if (nestedState?.cleanup) nestedState.cleanup()
        }
        el.remove()
      }

      state.feEachItems.delete(keyValue)
      state.bindings.delete(keyValue)
      state.lastItems.delete(keyValue)
      state.itemsByKey?.delete(keyValue)
    }
  }
}

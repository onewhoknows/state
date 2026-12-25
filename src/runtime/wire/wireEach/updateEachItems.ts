// src/runtime/wire/wireEach/updateEachItems.ts

import type { EachState } from '../../eachState.ts'

export function updateEachItems(
  state: EachState,
  newList: Array<Record<string, unknown>>,
): void {
  for (const item of newList) {
    const keyValue = String(item[state.keyField])
    const oldItem = state.lastItems.get(keyValue)
    if (Object.is(oldItem, item)) continue

    const bindings = state.bindings.get(keyValue)
    if (bindings) {
      for (const binding of bindings) {
        binding.apply(item[binding.field])
      }
    }
    state.lastItems.set(keyValue, item)
    state.itemsByKey?.set(keyValue, item)
  }
}

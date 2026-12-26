// src/runtime/wire/wireEach/updateOneEachItem.ts

import type { EachState } from '../../eachState.ts'

export function updateOneEachItem(
  state: EachState,
  keyValue: string,
  item: unknown,
): void {
  const oldItem = state.lastItems.get(keyValue)
  if (Object.is(oldItem, item)) return

  const bindings = state.bindings.get(keyValue)
  if (bindings) {
    for (const binding of bindings) {
      binding.apply((item as Record<string, unknown>)[binding.field])
    }
  }
  state.lastItems.set(keyValue, item)
  state.itemsByKey?.set(keyValue, item)
}

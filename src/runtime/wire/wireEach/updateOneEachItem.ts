// src/runtime/wire/wireEach/updateOneEachItem.ts

import type { EachState } from '../../eachState.ts'

export function updateOneEachItem(
  state: EachState,
  keyValue: string,
  item: unknown,
): void {
  const record = state.records.get(keyValue)
  if (!record) return

  // Object.is baseline (previously lastItems.get(keyValue))
  if (Object.is(record.item, item)) return

  for (const binding of record.bindings) {
    binding.apply((item as Record<string, unknown>)[binding.field])
  }
  record.item = item
}

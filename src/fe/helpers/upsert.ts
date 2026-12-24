// src/fe/helpers/upsert.ts
//
// Replace-in-place or append by key.
//   - If an item with the same key exists → replace it (same position)
//   - If no item matches → append
//
// Same-reference items are a no-op (no notification).

import type { Signal } from '../../types.ts'

export function upsert<T, K>(
  list: Signal<T[]>,
  keyFn: (item: T) => K,
  item: T,
): void {
  list.update(({ value }) => {
    const itemKey = keyFn(item)
    const idx = value.findIndex((existing) => keyFn(existing) === itemKey)
    if (idx === -1) return [...value, item]
    if (value[idx] === item) return value
    return [...value.slice(0, idx), item, ...value.slice(idx + 1)]
  })
}

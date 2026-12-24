// src/fe/helpers/updateAt.ts
//
// Update the item at the given index. `compute` receives the current item.
// Out-of-bounds, negative indexes, and no-op computes (Object.is equal) return
// the same array reference — no notification.

import type { Signal } from '../../types.ts'

export function updateAt<T>(
  list: Signal<T[]>,
  index: number,
  compute: (current: T) => T,
): void {
  list.update(({ value }) => {
    if (index < 0 || index >= value.length) return value
    const current = value[index] as T
    const next = compute(current)
    if (Object.is(next, current)) return value
    return [...value.slice(0, index), next, ...value.slice(index + 1)]
  })
}

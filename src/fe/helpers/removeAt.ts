// src/fe/helpers/removeAt.ts
//
// Remove the item at the given index. Out-of-bounds and negative indexes are
// silent no-ops — the signal is not notified.

import type { Signal } from '../../types.ts'

export function removeAt<T>(list: Signal<T[]>, index: number): void {
  list.update(({ value }) => {
    if (index < 0 || index >= value.length) return value
    return [...value.slice(0, index), ...value.slice(index + 1)]
  })
}

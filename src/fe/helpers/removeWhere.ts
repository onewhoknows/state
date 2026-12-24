// src/fe/helpers/removeWhere.ts
//
// Remove every item where the predicate returns true.
// If nothing matches, the signal is not notified (same array reference returned).

import type { Signal } from '../../types.ts'

export function removeWhere<T>(
  list: Signal<T[]>,
  predicate: (item: T) => boolean,
): void {
  list.update(({ value }) => {
    const next = value.filter((item) => !predicate(item))
    if (next.length === value.length) return value
    return next
  })
}

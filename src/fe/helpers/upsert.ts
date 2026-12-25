// src/fe/helpers/upsert.ts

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
    const next = [...value]
    next[idx] = item
    return next
  })
}

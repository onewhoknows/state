// src/fe/helpers/push.ts
//
// Append an item to a list signal. Two forms:
//   push(list, item)          — append item directly
//   push(list, () => item)    — compute item at push time (fresh values, etc.)
//
// Note: for function-valued signals (`Signal<(() => number)[]>`), the
// compute form is ambiguous — the runtime would call the function instead of
// pushing it. Use `list.update(({ value }) => [...value, fn])` directly.

import type { Signal } from '../../types.ts'

export function push<T>(list: Signal<T[]>, item: T): void
export function push<T>(list: Signal<T[]>, compute: () => T): void
export function push<T>(list: Signal<T[]>, itemOrCompute: T | (() => T)): void {
  const item = typeof itemOrCompute === 'function'
    ? (itemOrCompute as () => T)()
    : itemOrCompute
  list.update(({ value }) => [...value, item])
}

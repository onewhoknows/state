// src/fe/helpers/unshift.ts
//
// Prepend an item to a list signal. Same compute-form caveat as push.

import type { Signal } from '../../types.ts'

export function unshift<T>(list: Signal<T[]>, item: T): void
export function unshift<T>(list: Signal<T[]>, compute: () => T): void
export function unshift<T>(list: Signal<T[]>, itemOrCompute: T | (() => T)): void {
  const item = typeof itemOrCompute === 'function'
    ? (itemOrCompute as () => T)()
    : itemOrCompute
  list.update(({ value }) => [item, ...value])
}

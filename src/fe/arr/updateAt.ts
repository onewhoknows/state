// src/fe/arr/updateAt.ts

import type { ArrState } from '../../types.ts'

export function updateAt<T>(state: ArrState<T>): (index: number, fn: (current: T) => T) => void {
  return (index: number, fn: (current: T) => T): void => {
    if (index < 0 || index >= state.items.length) return
    const current = state.items[index]!
    const next = fn(current)
    if (Object.is(next, current)) return
    state.items[index] = next
    state.persistWrite()
    state.emit({ kind: 'update', index, item: next })
  }
}

// src/fe/arr/shift.ts

import type { ArrState } from '../../types.ts'

export function shift<T>(state: ArrState<T>): () => T | undefined {
  return (): T | undefined => {
    if (state.items.length === 0) return undefined
    const item = state.items.shift()!
    state.persistWrite()
    state.emit({ kind: 'remove', index: 0 })
    return item
  }
}

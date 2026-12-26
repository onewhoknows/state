// src/fe/arr/pop.ts

import type { ArrState } from '../../types.ts'

export function pop<T>(state: ArrState<T>): () => T | undefined {
  return (): T | undefined => {
    if (state.items.length === 0) return undefined
    const item = state.items.pop()!
    state.persistWrite()
    state.emit({ kind: 'remove', index: state.items.length })
    return item
  }
}

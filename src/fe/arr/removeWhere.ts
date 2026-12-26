// src/fe/arr/removeWhere.ts

import type { ArrState } from '../../types.ts'

export function removeWhere<T>(state: ArrState<T>): (predicate: (item: T) => boolean) => void {
  return (predicate: (item: T) => boolean): void => {
    const toRemove: number[] = []
    for (let i = 0; i < state.items.length; i++) {
      if (predicate(state.items[i]!)) toRemove.push(i)
    }
    if (toRemove.length === 0) return
    for (let i = toRemove.length - 1; i >= 0; i--) {
      const idx = toRemove[i]!
      state.items.splice(idx, 1)
      state.persistWrite()
      state.emit({ kind: 'remove', index: idx })
    }
  }
}

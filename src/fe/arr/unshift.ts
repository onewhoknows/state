// src/fe/arr/unshift.ts

import type { ArrState } from '../../types.ts'

export function unshift<T>(state: ArrState<T>): (...items: T[]) => void {
  return (...newItems: T[]): void => {
    if (newItems.length === 0) return
    state.items.unshift(...newItems)
    state.persistWrite()
    for (let i = 0; i < newItems.length; i++) {
      state.emit({ kind: 'add', index: i, item: newItems[i]! })
    }
  }
}

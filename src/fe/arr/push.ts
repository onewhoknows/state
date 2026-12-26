// src/fe/arr/push.ts

import type { ArrState } from '../../types.ts'

export function push<T>(state: ArrState<T>): (...items: T[]) => void {
  return (...newItems: T[]): void => {
    if (newItems.length === 0) return
    const baseIndex = state.items.length
    state.items.push(...newItems)
    state.persistWrite()
    for (let i = 0; i < newItems.length; i++) {
      state.emit({ kind: 'add', index: baseIndex + i, item: newItems[i]! })
    }
  }
}

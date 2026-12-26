// src/fe/arr/insertAt.ts

import type { ArrState } from '../../types.ts'

export function insertAt<T>(state: ArrState<T>): (index: number, item: T) => void {
  return (index: number, item: T): void => {
    if (index < 0 || index > state.items.length) return
    state.items.splice(index, 0, item)
    state.persistWrite()
    state.emit({ kind: 'add', index, item })
  }
}

// src/fe/arr/removeAt.ts

import type { ArrState } from '../../types.ts'

export function removeAt<T>(state: ArrState<T>): (index: number) => void {
  return (index: number): void => {
    if (index < 0 || index >= state.items.length) return
    state.items.splice(index, 1)
    state.persistWrite()
    state.emit({ kind: 'remove', index })
  }
}

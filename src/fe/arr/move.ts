// src/fe/arr/move.ts

import type { ArrState } from '../../types.ts'

export function move<T>(state: ArrState<T>): (from: number, to: number) => void {
  return (from: number, to: number): void => {
    if (from < 0 || from >= state.items.length) return
    if (to < 0 || to >= state.items.length) return
    if (from === to) return
    const [item] = state.items.splice(from, 1)
    state.items.splice(to, 0, item!)
    state.persistWrite()
    state.emit({ kind: 'move', from, to })
  }
}

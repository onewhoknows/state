// src/fe/arr/upsert.ts

import type { ArrState } from '../../types.ts'

export function upsert<T>(state: ArrState<T>): (keyFn: (item: T) => string | number, item: T) => void {
  return (keyFn: (item: T) => string | number, item: T): void => {
    const itemKey = keyFn(item)
    for (let i = 0; i < state.items.length; i++) {
      if (keyFn(state.items[i]!) === itemKey) {
        if (Object.is(state.items[i], item)) return
        state.items[i] = item
        state.persistWrite()
        state.emit({ kind: 'update', index: i, item })
        return
      }
    }
    const index = state.items.length
    state.items.push(item)
    state.persistWrite()
    state.emit({ kind: 'add', index, item })
  }
}

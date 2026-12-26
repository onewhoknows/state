// src/fe/arr/set.ts

import type { ArrState } from '../../types.ts'

export function set<T>(state: ArrState<T>): (list: T[]) => void {
  return (newList: T[]): void => {
    if (Object.is(newList, state.items)) return
    state.items.length = 0
    state.items.push(...newList)
    state.persistWrite()
    state.emit({ kind: 'set', list: [...state.items] })
  }
}

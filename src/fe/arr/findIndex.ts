// src/fe/arr/findIndex.ts

import { track } from '../tracking.ts'
import type { ArrState } from '../../types.ts'

export function findIndex<T>(state: ArrState<T>): (predicate: (item: T) => boolean) => number {
  return (predicate: (item: T) => boolean): number => {
    if (state.signalRef.current) track(state.signalRef.current)
    return state.items.findIndex(predicate)
  }
}

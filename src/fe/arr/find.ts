// src/fe/arr/find.ts

import { track } from '../tracking.ts'
import type { ArrState } from '../../types.ts'

export function find<T>(state: ArrState<T>): (predicate: (item: T) => boolean) => T | undefined {
  return (predicate: (item: T) => boolean): T | undefined => {
    if (state.signalRef.current) track(state.signalRef.current)
    return state.items.find(predicate)
  }
}

// src/fe/arr/get.ts

import { track } from '../tracking.ts'
import type { ArrState } from '../../types.ts'

export function get<T>(state: ArrState<T>): () => readonly T[] {
  return (): readonly T[] => {
    if (state.signalRef.current) track(state.signalRef.current)
    return state.items
  }
}

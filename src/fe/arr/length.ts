// src/fe/arr/length.ts

import { track } from '../tracking.ts'
import type { ArrState } from '../../types.ts'

export function length<T>(state: ArrState<T>): () => number {
  return (): number => {
    if (state.signalRef.current) track(state.signalRef.current)
    return state.items.length
  }
}

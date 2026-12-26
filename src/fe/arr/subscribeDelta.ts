// src/fe/arr/subscribeDelta.ts

import type { ArrState, ArrayDelta } from '../../types.ts'

export function subscribeDelta<T>(state: ArrState<T>): (fn: (delta: ArrayDelta<T>) => void) => () => void {
  return (fn): () => void => {
    state.deltaSubscribers.add(fn)
    return () => { state.deltaSubscribers.delete(fn) }
  }
}

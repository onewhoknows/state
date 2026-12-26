// src/fe/arr/subscribe.ts

import type { ArrState } from '../../types.ts'

export function subscribe<T>(state: ArrState<T>): (fn: (list: readonly T[]) => void) => () => void {
  return (fn: (list: readonly T[]) => void): () => void => {
    state.listSubscribers.add(fn)
    fn(state.items)
    return () => { state.listSubscribers.delete(fn) }
  }
}

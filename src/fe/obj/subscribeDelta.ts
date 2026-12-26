// src/fe/obj/subscribeDelta.ts

import type { ObjState, ObjDelta } from '../../types.ts'

export function subscribeDelta<T extends object>(
  state: ObjState<T>,
): (fn: (delta: ObjDelta<T>) => void) => () => void {
  return (fn: (delta: ObjDelta<T>) => void): () => void => {
    state.deltaSubscribers.add(fn)
    return () => { state.deltaSubscribers.delete(fn) }
  }
}

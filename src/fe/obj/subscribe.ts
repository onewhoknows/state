// src/fe/obj/subscribe.ts

import type { ObjState } from '../../types.ts'

export function subscribe<T extends object>(
  state: ObjState<T>,
): (fn: (obj: Readonly<T>) => void) => () => void {
  return (fn: (obj: Readonly<T>) => void): () => void => {
    state.objSubscribers.add(fn)
    fn(state.obj)
    return () => { state.objSubscribers.delete(fn) }
  }
}

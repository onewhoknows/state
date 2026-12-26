// src/fe/obj/get.ts

import { track } from '../tracking.ts'
import type { ObjState } from '../../types.ts'

export function get<T extends object>(state: ObjState<T>): () => Readonly<T> {
  return (): Readonly<T> => {
    if (state.signalRef.current) track(state.signalRef.current)
    return state.obj
  }
}

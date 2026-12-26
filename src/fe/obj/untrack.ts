// src/fe/obj/untrack.ts

import type { ObjState } from '../../types.ts'

export function untrack<T extends object>(state: ObjState<T>): () => Readonly<T> {
  return (): Readonly<T> => state.obj
}

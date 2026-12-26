// src/fe/obj/writeProp.ts
//
// Shared write path for a single property — used by setProp() and by
// PropSignal.set(). Early-exits on Object.is-equal so redundant writes
// emit no delta.

import type { ObjState } from '../../types.ts'

export function writeProp<T extends object, K extends keyof T>(
  state: ObjState<T>,
  key: K,
  value: T[K],
): void {
  if (Object.is(state.obj[key], value)) return
  state.obj[key] = value
  state.persistWrite()
  state.emit({ kind: 'prop', key, value })
}

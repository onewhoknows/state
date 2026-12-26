// src/fe/obj/set.ts
//
// Full-replace fallback. Replaces ALL keys (deletes keys absent from newObj)
// while preserving the live reference. Emits a single `set` delta — no
// per-key diffing, that's assign()'s job.

import type { ObjState } from '../../types.ts'

export function set<T extends object>(state: ObjState<T>): (newObj: T) => void {
  return (newObj: T): void => {
    if (Object.is(newObj, state.obj)) return
    const obj = state.obj
    for (const key of Object.keys(obj) as (keyof T)[]) {
      if (!Object.prototype.hasOwnProperty.call(newObj, key)) {
        delete obj[key]
      }
    }
    for (const key of Object.keys(newObj) as (keyof T)[]) {
      obj[key] = newObj[key]
    }
    state.persistWrite()
    state.emit({ kind: 'set', obj })
  }
}

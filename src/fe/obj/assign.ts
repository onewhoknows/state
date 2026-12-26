// src/fe/obj/assign.ts
//
// Shallow-merge a partial into the object. Iterates the partial's keys,
// mutates only changed keys in place, early-exits if nothing changed, then
// emits one `prop` delta per changed key.
//
// All mutations happen before any emit — so when the first delta's
// subscribers run, the whole object already reflects every change (no
// intermediate-state glitch for readers of the live reference).

import type { ObjState } from '../../types.ts'

export function assign<T extends object>(
  state: ObjState<T>,
): (partial: Partial<T>) => void {
  return (partial: Partial<T>): void => {
    const changedKeys: (keyof T)[] = []
    for (const key of Object.keys(partial) as (keyof T)[]) {
      const next = partial[key] as T[keyof T]
      if (!Object.is(state.obj[key], next)) {
        state.obj[key] = next
        changedKeys.push(key)
      }
    }
    if (changedKeys.length === 0) return
    state.persistWrite()
    for (const key of changedKeys) {
      state.emit({ kind: 'prop', key, value: state.obj[key] })
    }
  }
}

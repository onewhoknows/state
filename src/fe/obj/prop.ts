// src/fe/obj/prop.ts
//
// Per-property signal. Cached per key. `subscribe()` registers with the obj's
// per-prop subscriber map — fires ONLY when that key changes. `set()` writes
// through the parent object via the shared writeProp path.
//
// __id is a getter: `${baseSignalId}.${key}` (e.g. `home.form.foo`).

import { track } from '../tracking.ts'
import type { ObjState, PropSignal } from '../../types.ts'
import { writeProp } from './writeProp.ts'

export function prop<T extends object>(
  state: ObjState<T>,
): <K extends keyof T>(key: K) => PropSignal<T[K]> {
  return <K extends keyof T>(key: K): PropSignal<T[K]> => {
    const cached = state.propSignals.get(key)
    if (cached) return cached as PropSignal<T[K]>

    const propSignal: PropSignal<T[K]> = {
      __kind: 'propSignal',
      get __id() {
        const baseId =
          (state.signalRef.current as unknown as { __id?: string } | undefined)?.__id ?? ''
        return `${baseId}.${String(key)}`
      },
      get: () => {
        track(propSignal)
        return state.obj[key]
      },
      set: (value) => {
        writeProp(state, key, value)
      },
      subscribe: (fn) => {
        let subs = state.propSubscribers.get(key)
        if (!subs) {
          subs = new Set()
          state.propSubscribers.set(key, subs)
        }
        subs.add(fn)
        fn(state.obj[key])
        return () => { subs!.delete(fn) }
      },
      untrack: () => state.obj[key],
    }

    state.propSignals.set(key, propSignal)
    return propSignal
  }
}

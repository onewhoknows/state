// src/runtime/transferSignals.ts
//
// Transfer signals across HMR — and clean up registry entries for keys
// that were removed from the source file. Without the cleanup, a key
// removed in a `.state.ts` file leaves its registry entry forever
// (overwritten on HMR only when the key still exists).

import { getSubscribers } from '../fe/subscribers.ts'
import { removePersistSignal } from '../fe/persist/removePersistSignal.ts'
import { unregister } from './registry.ts'
import type { Signal, Computed } from '../types.ts'

type Value = { __kind?: string, __id?: string }

function kindOrder(v: unknown): number {
  const kind = (v as { __kind?: string } | undefined)?.__kind
  if (kind === 'signal') return 0
  if (kind === 'computed') return 1
  return 2
}

export function transferSignals(
  oldProxy: Record<string, unknown>,
  newProxy: Record<string, unknown>,
): void {
  const keys = Object.keys(oldProxy).sort(
    (a, b) => kindOrder(oldProxy[a]) - kindOrder(oldProxy[b]),
  )

  for (const key of keys) {
    const oldVal = oldProxy[key] as Value | undefined
    const newVal = newProxy[key] as Value | undefined

    if (!newVal) {
      // Key was removed from the source file — clean up registry + persist
      if (oldVal?.__id) unregister(oldVal.__id)
      if (oldVal?.__kind === 'signal') removePersistSignal(oldVal)
      continue
    }

    if (!oldVal) continue

    if (oldVal.__kind === 'signal' && newVal.__kind === 'signal') {
      const oldSig = oldVal as unknown as Signal<unknown>
      const newSig = newVal as unknown as Signal<unknown>
      newSig.set(oldSig.get())
      for (const sub of getSubscribers(oldSig)) {
        newSig.subscribe(sub as (v: unknown) => void)
      }
      removePersistSignal(oldSig)
    } else if (oldVal.__kind === 'computed' && newVal.__kind === 'computed') {
      const oldComp = oldVal as unknown as Computed<unknown>
      const newComp = newVal as unknown as Computed<unknown>
      for (const sub of getSubscribers(oldComp)) {
        newComp.subscribe(sub as (v: unknown) => void)
      }
    }
  }
}

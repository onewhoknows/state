// src/runtime/transferSignals/transferSignals.ts
//
// Orchestrator — sorts keys by kind and dispatches to the appropriate
// transfer function. Removed keys clean up registry + persist.

import type { Signal, Computed, ArraySignal, ObjectSignal } from '../../types.ts'
import { transferObj } from './transferObj.ts'
import { sortKeysByKind } from './sortKeysByKind.ts'
import { transferSignal } from './transferSignal.ts'
import { transferComputed } from './transferComputed.ts'
import { transferArray } from './transferArray.ts'
import { handleRemovedKey } from './handleRemovedKey.ts'

type Value = { __kind?: string; __id?: string }

export function transferSignals(
  oldProxy: Record<string, unknown>,
  newProxy: Record<string, unknown>,
): void {
  const keys = sortKeysByKind(Object.keys(oldProxy), oldProxy)

  for (const key of keys) {
    const oldVal = oldProxy[key] as Value | undefined
    const newVal = newProxy[key] as Value | undefined

    if (!newVal) {
      handleRemovedKey(oldVal)
      continue
    }
    if (!oldVal) continue

    if (oldVal.__kind === 'signal' && newVal.__kind === 'signal') {
      transferSignal(oldVal as unknown as Signal<unknown>, newVal as unknown as Signal<unknown>)
    } else if (oldVal.__kind === 'computed' && newVal.__kind === 'computed') {
      transferComputed(oldVal as unknown as Computed<unknown>, newVal as unknown as Computed<unknown>)
    } else if (oldVal.__kind === 'array' && newVal.__kind === 'array') {
      transferArray(oldVal as unknown as ArraySignal<unknown>, newVal as unknown as ArraySignal<unknown>)
    } else if (oldVal.__kind === 'object' && newVal.__kind === 'object') {
      transferObj(
        oldVal as unknown as ObjectSignal<object>,
        newVal as unknown as ObjectSignal<object>,
      )
    }
  }
}

// src/runtime/wire/wireEach/reconcileEachItems/reconcileEachItems.ts
//
// Orchestrator for the reconcile passes. Returns { orderChanged } for diff()
// to gate reorderEachItems.

import type { EachState } from '../../../eachState.ts'
import { scanAndUpdate } from './scanAndUpdate.ts'
import { removeOrphans } from './removeOrphans.ts'
import { addNew } from './addNew.ts'
import { checkOrderChanged } from './checkOrderChanged.ts'

export function reconcileEachItems(
  wrapper: Element,
  state: EachState,
  newList: Array<Record<string, unknown>>,
): { orderChanged: boolean } {
  const { newKeys, toAdd, matched } = scanAndUpdate(state, newList)
  removeOrphans(state, newKeys, matched)
  addNew(wrapper, state, toAdd)

  // Sync feEachItemOrder BEFORE checkOrderChanged.
  //
  // `feEachItemOrder` is only set on the array/delta-protocol path
  // (wireEachFromArray). For that path, order is reconciled by move deltas
  // and the return value from reconcile here is only consulted on hydration
  // mismatch — so reporting false after sync is correct.
  //
  // For the signal path (wireEach), `feEachItemOrder` is undefined and this
  // block is skipped; checkOrderChanged falls back to its other source of
  // truth (feEachItems / lastItems), so reorder detection still works there.
  if (state.feEachItemOrder) {
    state.feEachItemOrder.length = 0
    for (const item of newList) {
      state.feEachItemOrder.push(String(item[state.keyField]))
    }
  }

  const orderChanged = checkOrderChanged(state, newList)
  return { orderChanged }
}

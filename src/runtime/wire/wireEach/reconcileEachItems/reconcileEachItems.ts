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
  const { newKeys, toAdd } = scanAndUpdate(state, newList)
  removeOrphans(state, newKeys)
  addNew(wrapper, state, toAdd)

  // Sync childrenOrder BEFORE checkOrderChanged.
  if (state.childrenOrder) {
    state.childrenOrder.length = 0
    for (const item of newList) {
      state.childrenOrder.push(String(item[state.keyField]))
    }
  }

  const orderChanged = checkOrderChanged(state, newList)
  return { orderChanged }
}

// src/runtime/wire/wireEach/handleArrayDelta.ts
//
// Dispatch array delta to the corresponding each handler.
// Each handler is O(1) DOM work per mutation.

import type { EachState } from '../../eachState.ts'
import type { ArrayDelta } from '../../../types.ts'
import { addOneEachItem } from './addOneEachItem.ts'
import { removeOneEachItem } from './removeOneEachItem.ts'
import { updateOneEachItem } from './updateOneEachItem.ts'
import { moveOneEachItem } from './moveOneEachItem.ts'
import { reconcileEachItems } from './reconcileEachItems/reconcileEachItems.ts'

export function handleArrayDelta(
  wrapper: Element,
  state: EachState,
  delta: ArrayDelta<unknown>,
): void {
  const order = state.feEachItemOrder
  if (!order) return

  switch (delta.kind) {
    case 'add': {
      const keyValue = String((delta.item as Record<string, unknown>)[state.keyField])
      addOneEachItem(wrapper, state, delta.item, delta.index, keyValue)
      break
    }
    case 'remove': {
      const keyValue = order[delta.index]
      if (!keyValue) return
      removeOneEachItem(state, delta.index, keyValue)
      break
    }
    case 'update': {
      const keyValue = order[delta.index]
      if (!keyValue) return
      updateOneEachItem(state, keyValue, delta.item)
      break
    }
    case 'move': {
      const keyValue = order[delta.from]
      if (!keyValue) return
      moveOneEachItem(wrapper, state, delta.from, delta.to, keyValue)
      break
    }
    case 'set': {
      reconcileEachItems(wrapper, state, delta.list as Array<Record<string, unknown>>)
      break
    }
  }
}

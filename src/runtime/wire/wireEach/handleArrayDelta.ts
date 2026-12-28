// src/runtime/wire/wireEach/handleArrayDelta.ts
//
// Dispatch array delta to the corresponding each handler, then maintain
// record.index in lockstep. Handlers own DOM + childrenOrder + item +
// elements + bindings; this file owns index bookkeeping — one place to
// reason about, one place to test.
//
// index-shift semantics:
//   - add: shift entries at >= delta.index up, then set new record's index
//   - remove: shift entries at > delta.index down (record already deleted)
//   - update: position unchanged — no index work
//   - move: shift entries in the affected range, then set moved's index
//   - set: delegate to reconcileEachItems (scanAndUpdate rebuilds indices)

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
  const order = state.childrenOrder
  if (!order) return

  switch (delta.kind) {
    case 'add': {
      const keyValue = String((delta.item as Record<string, unknown>)[state.keyField])
      addOneEachItem(wrapper, state, delta.item, delta.index, keyValue)

      // addOneEachItem may have bailed (no template) — check for record
      const record = state.records.get(keyValue)
      if (!record) break

      // Shift existing entries at >= delta.index up by 1. The newly-created
      // record has index: -1 (sentinel) — `-1 >= delta.index` is false for
      // any non-negative delta.index, so it's naturally skipped.
      for (const [, r] of state.records) {
        if (r.index >= delta.index) r.index++
      }
      record.index = delta.index
      break
    }
    case 'remove': {
      const keyValue = order[delta.index]
      if (!keyValue) return
      if (!state.records.has(keyValue)) return

      removeOneEachItem(state, delta.index, keyValue)

      // Shift remaining entries at > delta.index down by 1. Skip the loop
      // entirely on pop-from-end (nothing will match).
      if (delta.index < state.records.size) {
        for (const [, r] of state.records) {
          if (r.index > delta.index) r.index--
        }
      }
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
      const record = state.records.get(keyValue)
      if (!record) return

      moveOneEachItem(wrapper, state, delta.from, delta.to, keyValue)

      if (delta.from !== delta.to) {
        if (delta.from < delta.to) {
          // Forward — entries in (from, to] shift down by 1
          for (const [, r] of state.records) {
            if (r.index > delta.from && r.index <= delta.to) r.index--
          }
        } else {
          // Backward — entries in [to, from) shift up by 1
          for (const [, r] of state.records) {
            if (r.index >= delta.to && r.index < delta.from) r.index++
          }
        }
        record.index = delta.to
      }
      break
    }
    case 'set': {
      reconcileEachItems(wrapper, state, delta.list as Array<Record<string, unknown>>)
      break
    }
  }
}
